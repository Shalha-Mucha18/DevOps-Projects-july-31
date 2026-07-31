variable "name" {
  description = "Name prefix for all resources in this module."
  type        = string
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "az_count" {
  description = "AZs to span. Two is the minimum an ALB accepts."
  type        = number
  default     = 2

  validation {
    condition     = var.az_count >= 2
    error_message = "az_count must be at least 2 for a load-balanced deployment."
  }
}

variable "single_nat_gateway" {
  description = "Share one NAT across all AZs. Cheaper, but an AZ-level SPOF."
  type        = bool
  default     = true
}

variable "container_ports" {
  description = "Container ports the ALB is allowed to reach on ECS tasks."
  type        = list(number)
  default     = [8000, 8080]
}
