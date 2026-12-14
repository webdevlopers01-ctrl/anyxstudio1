"use client";

import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type WorkPost = { id: string; title: string; category: string; description: string; media_url: string | null; created_at: string };
const elevatedRoles = new Set(["owner", "admin"]);

export function WorkPosts() {
  // Keep one browser client for the lifetime of this component. Recreating it on
  // every render can trigger duplicate loading requests on slower devices.
  const supabase = useMemo(() => createClient(), []);
  const [posts, setPosts] = useState<WorkPost[]>([]);
  const [canPost, setCanPost] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Creative work");
  const [description, setDescription] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [setupMissing, setSetupMissing] = useState(false);
  const [editingPost, setEditingPost] = useState<WorkPost | null>(null);

  useEffect(() => {
    const load = async () => {
      const [postResult, sessionResult] = await Promise.all([
        supabase.from("work_posts").select("id,title,category,description,media_url,created_at").order("created_at", { ascending: false }),
        supabase.auth.getSession(),
      ]);
      if (postResult.error) {
        setSetupMissing(postResult.error.code === "42P01" || postResult.error.message.toLowerCase().includes("work_posts"));
      } else {
        setPosts(postResult.data || []);
      }
      const user = sessionResult.data.session?.user;
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        setCanPost(Boolean(profile?.role && elevatedRoles.has(profile.role)));
      }
      setLoading(false);
    };
    load().catch(() => setLoading(false));
  }, [supabase]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true); setError("");
    const { data: { session } } = await supabase.auth.getSession(); const user = session?.user;
    if (!user) { setError("Please sign in with your studio account."); setSaving(false); return; }
    let uploadedMediaUrl = mediaUrl.trim() || null;
    if (mediaFile) {
      if (!["image/jpeg", "image/png", "image/webp", "video/mp4"].includes(mediaFile.type) || mediaFile.size > 50 * 1024 * 1024) { setError("Use JPG, PNG, WebP or MP4 files under 50 MB."); setSaving(false); return; }
      const safeName = mediaFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("work-media").upload(path, mediaFile, { contentType: mediaFile.type, upsert: false });
      if (uploadError) { setError("Image upload could not be completed. Please try again."); setSaving(false); return; }
      uploadedMediaUrl = supabase.storage.from("work-media").getPublicUrl(path).data.publicUrl;
    }
    const payload = { title, category, description, media_url: uploadedMediaUrl };
    const request = editingPost ? supabase.from("work_posts").update(payload).eq("id", editingPost.id).select("id,title,category,description,media_url,created_at").single() : supabase.from("work_posts").insert({ author_id: user.id, ...payload }).select("id,title,category,description,media_url,created_at").single();
    const { data, error: saveError } = await request;
    if (saveError) {
      const migrationMissing = saveError.code === "42P01" || saveError.message.toLowerCase().includes("work_posts");
      setSetupMissing(migrationMissing);
      setError(migrationMissing ? "Work posting is being set up. Please apply the Work Posts database migration, then try again." : saveError.message);
      setSaving(false);
      return;
    }
    setPosts(items => editingPost ? items.map(item => item.id === data.id ? data : item) : [data, ...items]); setTitle(""); setCategory("Creative work"); setDescription(""); setMediaUrl(""); setMediaFile(null); setEditingPost(null); setOpen(false); setSaving(false);
  };

  const chooseMedia = (event: ChangeEvent<HTMLInputElement>) => { setMediaFile(event.target.files?.[0] || null); setError(""); };
  const editPost = (post: WorkPost) => { setEditingPost(post); setTitle(post.title); setCategory(post.category); setDescription(post.description); setMediaUrl(post.media_url || ""); setMediaFile(null); setError(""); setOpen(true); };
  const deletePost = async (id: string) => { if (!window.confirm("Delete this display post?")) return; setError(""); const { error } = await supabase.from("work_posts").delete().eq("id", id); if (error) { setError(error.message); return; } setPosts(items => items.filter(item => item.id !== id)); };
  const closeEditor = () => { setOpen(false); setEditingPost(null); setError(""); };
  return <section className="anyx-community-work"><div className="container"><div className="community-work-head"><div><span>STUDIO SUBMISSIONS</span><h2>Fresh work from<br/><em>the ANYX floor.</em></h2></div>{canPost && <button className="work-post-button" onClick={() => { setEditingPost(null); setTitle(""); setCategory("Creative work"); setDescription(""); setMediaUrl(""); setMediaFile(null); setOpen(true); }}><Plus size={17}/> Post work</button>}</div>{error && !open && <p className="work-post-error">{error}</p>}{loading ? <p className="community-work-loading">Loading studio work…</p> : setupMissing ? <div className="community-work-empty"><ImagePlus size={24}/><p>Studio work is being connected. Please apply the Work Posts database migration to activate publishing.</p></div> : posts.length ? <div className="community-work-grid">{posts.map(post => <article className="community-work-card" key={post.id}>{post.media_url ? post.media_url.toLowerCase().includes(".mp4") ? <video src={post.media_url} aria-label={post.title} controls preload="metadata" /> : <img src={post.media_url} alt={post.title} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div className="community-work-placeholder"><ImagePlus size={27}/><span>ANYX WORK</span></div>}<div><span>{post.category}</span><h3>{post.title}</h3>{post.description && <p>{post.description}</p>}<small>ANYX Studio</small>{canPost && <div className="work-post-actions"><button onClick={() => editPost(post)}><Pencil size={14}/> Edit</button><button className="work-post-delete" onClick={() => deletePost(post.id)}><Trash2 size={14}/> Delete</button></div>}</div></article>)}</div> : <div className="community-work-empty"><ImagePlus size={24}/><p>New studio work will land here soon.</p></div>}</div>{open && <div className="work-post-modal" role="dialog" aria-modal="true" aria-label={editingPost ? "Edit post" : "Post work"}><form onSubmit={submit}><div className="work-post-modal-head"><div><span>STUDIO WORK</span><h2>{editingPost ? "Edit post" : "Post your work"}</h2></div><button type="button" onClick={closeEditor} aria-label="Close"><X size={20}/></button></div><label>Work title<input className="input" required minLength={2} maxLength={100} value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Valorant championship reveal" /></label><label>Category<input className="input" required minLength={2} maxLength={60} value={category} onChange={event => setCategory(event.target.value)} placeholder="GFX, VFX, Motion…" /></label><label>Upload image or video <small>Optional · JPG, PNG, WebP or MP4 · 50 MB max</small><input className="input" type="file" accept="image/jpeg,image/png,image/webp,video/mp4" onChange={chooseMedia} /></label><label>Image URL <small>Optional alternative</small><input className="input" type="url" maxLength={1200} value={mediaUrl} onChange={event => setMediaUrl(event.target.value)} placeholder="https://…" disabled={Boolean(mediaFile)} /></label><label>About this work<textarea className="input" maxLength={700} value={description} onChange={event => setDescription(event.target.value)} placeholder="Short creative context" /></label>{error && <p className="work-post-error">{error}</p>}<button className="btn btn-primary" disabled={saving || setupMissing}>{saving ? "Saving…" : editingPost ? "Save changes" : "Publish work"}</button></form></div>}</section>;
}
