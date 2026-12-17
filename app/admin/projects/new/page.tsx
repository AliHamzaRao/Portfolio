"use client"

import { ProjectForm } from "@/components/admin/forms/ProjectForm"
import AdminLayout from "@/components/admin/AdminLayout"

export default function NewProjectPage() {
  return (
    <AdminLayout>
      <ProjectForm />
    </AdminLayout>
  )
}
