"use client"

import { ProjectForm } from "@/components/admin/forms/ProjectForm"
import AdminLayout from "@/components/admin/AdminLayout"

export default function EditProjectPage({ params }: { params: { id: string } }) {
  return (
    <AdminLayout>
      <ProjectForm projectId={params.id} />
    </AdminLayout>
  )
}
