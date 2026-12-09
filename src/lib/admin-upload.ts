export type AdminUploadPurpose =
    | 'avatar'
    | 'resume'
    | 'document'
    | 'project_image'
    | 'project_video'

export async function uploadAdminFile(
    file: File,
    purpose: AdminUploadPurpose
): Promise<{ publicUrl: string; fileName: string; fileSize: number }> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('purpose', purpose)

    const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
    })

    const data = (await response.json()) as {
        publicUrl?: string
        fileName?: string
        fileSize?: number
        error?: string
    }

    if (!response.ok || !data.publicUrl) {
        throw new Error(data.error || 'Upload failed')
    }

    return {
        publicUrl: data.publicUrl,
        fileName: data.fileName || file.name,
        fileSize: data.fileSize ?? file.size,
    }
}
