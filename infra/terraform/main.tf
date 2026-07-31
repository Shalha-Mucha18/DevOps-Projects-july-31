locals {
  name    = "${var.project}-${var.environment}"
  is_prod = var.environment == "prod"

  ecr_repos = {
    api = "${var.project}-api"
    web = "${var.project}-web"
  }
}

module "network" {
  source = "./modules/network"

  name            = local.name
  vpc_cidr        = var.vpc_cidr
  az_count        = var.az_count
  container_ports = [var.api_container_port, var.web_container_port]

  # Prod gets a NAT per AZ so one AZ failure cannot cut outbound traffic
  # for every task in the VPC.
  single_nat_gateway = !local.is_prod
}

module "ecr" {
  source = "./modules/ecr"

  repository_names = values(local.ecr_repos)
}

module "alb" {
  source = "./modules/alb"

  name                       = local.name
  subnet_ids                 = module.network.public_subnet_ids
  security_group_id          = module.network.alb_security_group_id
  enable_deletion_protection = local.is_prod
}

module "database" {
  source = "./modules/rds"

  name              = local.name
  subnet_ids        = module.network.private_subnet_ids
  security_group_id = module.network.db_security_group_id

  instance_class          = var.db_instance_class
  allocated_storage       = var.db_allocated_storage
  multi_az                = local.is_prod
  backup_retention_period = local.is_prod ? 14 : 1
  deletion_protection     = local.is_prod
}

resource "aws_ecs_cluster" "main" {
  name = local.name

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

module "api" {
  source = "./modules/ecs-service"

  service_name = "api"
  cluster_name = aws_ecs_cluster.main.name
  cluster_id   = aws_ecs_cluster.main.id
  region       = var.region

  vpc_id            = module.network.vpc_id
  subnet_ids        = module.network.private_subnet_ids
  security_group_id = module.network.ecs_security_group_id

  listener_arn           = module.alb.listener_arn
  listener_rule_priority = 100
  path_patterns          = ["/api/*", "/health", "/docs", "/redoc"]

  image             = "${module.ecr.repository_urls[local.ecr_repos.api]}:${var.api_image_tag}"
  container_port    = var.api_container_port
  health_check_path = "/health"
  cpu               = var.api_cpu
  memory            = var.api_memory
  desired_count     = var.api_desired_count

  environment = {
    DEBUG      = "false"
    UPLOAD_DIR = "/data/uploads"
    # Empty: the ALB serves both tiers on one origin, so requests are
    # same-origin and no CORS allowance is needed.
    ALLOWED_ORIGINS = ""
  }

  secrets = {
    for key in ["SECRET_KEY", "REFRESH_SECRET_KEY", "DATABASE_URL"] :
    key => "${aws_secretsmanager_secret.app.arn}:${key}::"
  }

  execution_role_arn = aws_iam_role.task_execution.arn
  task_role_arn      = aws_iam_role.task.arn
}

module "web" {
  source = "./modules/ecs-service"

  service_name = "web"
  cluster_name = aws_ecs_cluster.main.name
  cluster_id   = aws_ecs_cluster.main.id
  region       = var.region

  vpc_id            = module.network.vpc_id
  subnet_ids        = module.network.private_subnet_ids
  security_group_id = module.network.ecs_security_group_id

  listener_arn = module.alb.listener_arn
  # Catch-all, so it must sort after every specific rule.
  listener_rule_priority = 500
  path_patterns          = ["/*"]

  image             = "${module.ecr.repository_urls[local.ecr_repos.web]}:${var.web_image_tag}"
  container_port    = var.web_container_port
  health_check_path = "/"
  cpu               = var.web_cpu
  memory            = var.web_memory
  desired_count     = var.web_desired_count

  health_check_grace_period_seconds = 30
  enable_execute_command            = false

  execution_role_arn = aws_iam_role.task_execution.arn
  task_role_arn      = aws_iam_role.task.arn
}
