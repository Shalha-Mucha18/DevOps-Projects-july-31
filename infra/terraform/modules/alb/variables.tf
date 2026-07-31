variable "name" {
  type = string
}

variable "subnet_ids" {
  description = "Public subnets, at least two AZs."
  type        = list(string)
}

variable "security_group_id" {
  type = string
}

variable "enable_deletion_protection" {
  type    = bool
  default = false
}
