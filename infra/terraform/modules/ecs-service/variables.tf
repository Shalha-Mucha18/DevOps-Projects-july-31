variable "service_name" {
  description = "Short name, e.g. \"api\". Also the container name."
  type        = string
}

variable "cluster_name" {
  type = string
}

variable "cluster_id" {
  type = string
}

variable "region" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "subnet_ids" {
  description = "Private subnets for the tasks."
  type        = list(string)
}

variable "security_group_id" {
  type = string
}

variable "listener_arn" {
  type = string
}

variable "listener_rule_priority" {
  description = "Lower wins. Catch-all rules must use a higher number."
  type        = number
}

variable "path_patterns" {
  type = list(string)
}

variable "image" {
  description = "Full ECR image reference including tag."
  type        = string
}

variable "command" {
  description = "Overrides the image CMD. Null keeps the image default."
  type        = list(string)
  default     = null
}

variable "container_port" {
  type = number
}

variable "health_check_path" {
  type    = string
  default = "/"
}

variable "cpu" {
  type    = number
  default = 256
}

variable "memory" {
  type    = number
  default = 512
}

variable "cpu_architecture" {
  description = "Set to ARM64 for Graviton, but only if CI builds arm64 images."
  type        = string
  default     = "X86_64"
}

variable "desired_count" {
  type    = number
  default = 2
}

variable "environment" {
  description = "Plaintext env vars. Never put credentials here."
  type        = map(string)
  default     = {}
}

variable "secrets" {
  description = "Env var name => Secrets Manager ARN (optionally :json-key::)."
  type        = map(string)
  default     = {}
}

variable "execution_role_arn" {
  type = string
}

variable "task_role_arn" {
  type = string
}

variable "log_retention_days" {
  type    = number
  default = 30
}

variable "health_check_grace_period_seconds" {
  type    = number
  default = 60
}

variable "enable_execute_command" {
  description = "Allows `aws ecs execute-command` into a running task."
  type        = bool
  default     = true
}
