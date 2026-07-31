variable "project" {
  type    = string
  default = "teamflow"
}

variable "environment" {
  description = "Drives multi-AZ, backups, deletion protection and NAT count."
  type        = string
  default     = "dev"
}

variable "region" {
  type    = string
  default = "us-east-1"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "az_count" {
  type    = number
  default = 2
}

# ---- images ----

variable "api_image_tag" {
  description = "Tag pushed to the teamflow-api ECR repo by CI (the commit SHA)."
  type        = string
  default     = "latest"
}

variable "web_image_tag" {
  type    = string
  default = "latest"
}

# ---- services ----

variable "api_container_port" {
  type    = number
  default = 8000
}

variable "web_container_port" {
  type    = number
  default = 8080
}

variable "api_cpu" {
  type    = number
  default = 512
}

variable "api_memory" {
  type    = number
  default = 1024
}

variable "api_desired_count" {
  type    = number
  default = 2
}

variable "web_cpu" {
  type    = number
  default = 256
}

variable "web_memory" {
  type    = number
  default = 512
}

variable "web_desired_count" {
  type    = number
  default = 2
}

# ---- database ----

variable "db_instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "db_allocated_storage" {
  type    = number
  default = 20
}
