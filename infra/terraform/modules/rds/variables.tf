variable "name" {
  type = string
}

variable "subnet_ids" {
  description = "Private subnets across at least two AZs."
  type        = list(string)
}

variable "security_group_id" {
  type = string
}

variable "engine_version" {
  type    = string
  default = "16"
}

variable "instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "allocated_storage" {
  type    = number
  default = 20
}

variable "db_name" {
  type    = string
  default = "teamflow"
}

variable "username" {
  type    = string
  default = "teamflow"
}

variable "multi_az" {
  description = "Standby in a second AZ. Doubles the instance cost."
  type        = bool
  default     = false
}

variable "backup_retention_period" {
  type    = number
  default = 1
}

variable "deletion_protection" {
  description = "Also drives final snapshots and deferred apply."
  type        = bool
  default     = false
}
