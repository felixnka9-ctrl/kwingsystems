export type Project = { id: string; title: string; category: string; location: string; image: string; gallery_images?: string[]; show_on_homepage?: boolean; sort_order?: number; description?: string; detailed_description?: string; client?: string; year?: number; completion_date?: string; size?: number; size_unit?: string; status?: string; team?: unknown[] };
export type Service = { id: string; title: string; description: string; image: string; items?: string[]; sort_order?: number };
export type TeamMember = { id: string; name: string; role: string; image?: string; sort_order?: number };
export type Testimonial = { id: string; name: string; role?: string; content: string; featured?: boolean };
export type Partner = { id: string; name: string; logo_url?: string; sort_order?: number };
export type Author = { id: number; name: string; avatar?: string; bio?: string };
export type Tag = { id: number; name: string };
export type Post = {
    id: number;
    title: string;
    slug: string;
    excerpt?: string | null;
    status?: 'DRAFT' | 'PUBLISHED' | string;
    content: any;
    cover_image?: string | null;
    accent_color?: string | null;
    reading_time?: number;
    published_at?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    author?: Author;
    tags?: Tag[];
    related?: Post[];
    comments?: PostComment[];
};

export type PostComment = {
    id: number;
    name: string;
    content: string;
};
export type JobPost = { id: string; public_id: string; title: string; department: string; location: string; employment_type: string; salary_range?: string; level: string; education_requirements?: string[]; experience_years?: string; summary: string; description: string; requirements?: string[]; responsibilities?: string[]; questions?: string[]; status: string; expires_at: string; closed_at?: string };
export type Enquiry = { id: string; name: string; email: string; phone?: string; project_type: string; location?: string; budget?: string; brief: string; read: boolean; replied: boolean; custom_email?: string; replies?: Reply[]; created_at: string };
export type Reply = { id: string; message: string; sent_to: string; sent_from: string; attachment_url?: string; attachment_name?: string; created_at: string };
export type DiasporaProject = { id: string; access_code: string; client_name: string; client_email: string; title: string; location: string; category: string; total_cost: string|number; spent_amount: string|number; currency: string; status: string; plan_details?: string; weekly_updates?: any[] };
