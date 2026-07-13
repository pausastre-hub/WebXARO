-- =============================================================
-- Galería - Tablas necesarias para la página de galería
-- =============================================================

-- 1. Tabla de proyectos (carpetas)
CREATE TABLE public.gallery_projects (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text DEFAULT ''::text,
    prompt text DEFAULT ''::text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT gallery_projects_pkey PRIMARY KEY (id),
    CONSTRAINT gallery_projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id)
);

-- 2. Tabla de imágenes
CREATE TABLE public.gallery_images (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    project_id uuid,
    filename text NOT NULL,
    original_name text NOT NULL,
    storage_path text NOT NULL,
    url text NOT NULL,
    thumbnail_url text,
    prompt text DEFAULT ''::text,
    size integer DEFAULT 0,
    width integer DEFAULT 0,
    height integer DEFAULT 0,
    mime_type text DEFAULT 'image/jpeg'::text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT gallery_images_pkey PRIMARY KEY (id),
    CONSTRAINT gallery_images_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.gallery_projects(id) ON DELETE CASCADE,
    CONSTRAINT gallery_images_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id)
);

-- Índices para búsqueda rápida
CREATE INDEX idx_gallery_images_project_id ON public.gallery_images(project_id);
CREATE INDEX idx_gallery_images_created_at ON public.gallery_images(created_at DESC);
CREATE INDEX idx_gallery_projects_created_by ON public.gallery_projects(created_by);

-- 3. Bucket de storage para las imágenes (ejecutar en SQL editor de Supabase)
-- NOTA: Crear bucket 'gallery' en Supabase Storage desde la UI o con:
-- SELECT storage.create_bucket('gallery', 'Bucket para imágenes de la galería');

-- 4. Políticas RLS (opcional, si usas Row Level Security)
ALTER TABLE public.gallery_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver sus proyectos" ON public.gallery_projects
    FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Usuarios pueden crear sus proyectos" ON public.gallery_projects
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Usuarios pueden editar sus proyectos" ON public.gallery_projects
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Usuarios pueden eliminar sus proyectos" ON public.gallery_projects
    FOR DELETE USING (auth.uid() = created_by);

CREATE POLICY "Usuarios pueden ver imágenes de sus proyectos" ON public.gallery_images
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.gallery_projects WHERE id = project_id AND created_by = auth.uid())
    );

CREATE POLICY "Usuarios pueden subir imágenes a sus proyectos" ON public.gallery_images
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM public.gallery_projects WHERE id = project_id AND created_by = auth.uid())
    );

CREATE POLICY "Usuarios pueden eliminar imágenes de sus proyectos" ON public.gallery_images
    FOR DELETE USING (
        EXISTS (SELECT 1 FROM public.gallery_projects WHERE id = project_id AND created_by = auth.uid())
    );
