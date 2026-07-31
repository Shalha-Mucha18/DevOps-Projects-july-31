output "app_url" {
  description = "Public entrypoint. The API is served from /api/v1 on the same origin."
  value       = "http://${module.alb.dns_name}"
}

output "ecr_repository_urls" {
  description = "Push targets for CI."
  value       = module.ecr.repository_urls
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}

output "ecs_service_names" {
  value = {
    api = module.api.service_name
    web = module.web.service_name
  }
}

output "secret_arn" {
  description = "Holds SECRET_KEY, REFRESH_SECRET_KEY and DATABASE_URL."
  value       = aws_secretsmanager_secret.app.arn
}

output "db_endpoint" {
  value = module.database.address
}

output "migrate_command" {
  description = "One-off task that applies alembic migrations before a release."
  value       = <<-EOT
    aws ecs run-task \
      --cluster ${aws_ecs_cluster.main.name} \
      --task-definition ${module.api.task_definition_family} \
      --launch-type FARGATE \
      --network-configuration 'awsvpcConfiguration={subnets=[${join(",", module.network.private_subnet_ids)}],securityGroups=[${module.network.ecs_security_group_id}],assignPublicIp=DISABLED}' \
      --overrides '{"containerOverrides":[{"name":"api","command":["alembic","upgrade","head"]}]}'
  EOT
}
