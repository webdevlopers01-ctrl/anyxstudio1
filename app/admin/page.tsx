"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, ClipboardList, ImagePlus, LockKeyhole, Package, ShieldCheck, Users, Pencil, Trash2, X, Save, Search, FileText, ExternalLink, Send, XCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LoginButton, LogoutButton } from "@/components/login-button";
import { OwnerTeamManager } from "@/components/owner-team-manager";
import { games, projectStages, shopCategories } from "@/lib/data";
import { useAuthRole } from "@/components/auth-role-provider";

export default function Admin() {
  const supabase = useMemo(() => createClient(), []);
  const { role: authRole, ready: authReady, userId } = useAuthRole();
  const [ready, setReady] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [role, setRole] = useState<string>("artist");
  const [clients, setClients] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [trackedProjectId, setTrackedProjectId] = useState<string | null>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [quoteDrafts, setQuoteDrafts] = useState<Record<string, { price: string; note: string }>>({});
  const [requestBusyId, setRequestBusyId] = useState<string | null>(null);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState("");
  const [publishedProducts, setPublishedProducts] = useState<any[]>([]);
  const [manageCategory, setManageCategory] = useState("All"); const [manageSearch, setManageSearch] = useState(""); const [manageStatus, setManageStatus] = useState("active"); const [editingProduct, setEditingProduct] = useState<any | null>(null); const [manageError, setManageError] = useState(""); const [savingProduct, setSavingProduct] = useState(false);
  const [title, setTitle] = useState(""); const [brief, setBrief] = useState(""); const [clientId, setClientId] = useState(""); const [artistId, setArtistId] = useState(""); const [deadline, setDeadline] = useState("");
  const [homeMediaSlots, setHomeMediaSlots] = useState<any[]>([]); const [homeMediaBusy, setHomeMediaBusy] = useState<string | null>(null); const [homeMediaMessage, setHomeMediaMessage] = useState(""); const [homeMediaError, setHomeMediaError] = useState("");
  const [productName, setProductName] = useState(""); const [price, setPrice] = useState(""); const [category, setCategory] = useState(shopCategories[0]); const [game, setGame] = useState(games[0]); const [productType, setProductType] = useState<"product" | "package">("product"); const [packageItems, setPackageItems] = useState(""); const [productCover, setProductCover] = useState<File | null>(null); const [productDownloads, setProductDownloads] = useState<File[]>([]); const [productError, setProductError] = useState(""); const [publishing, setPublishing] = useState(false); const [downloadProgress, setDownloadProgress] = useState<{ loaded: number; total: number; percent: number; fileIndex: number; fileCount: number; fileName: string } | null>(null);

  const loadHomeMedia = async () => { const { data, error } = await supabase.from("home_media_slots").select("id,section_key,slot_number,image_url,storage_path").order("section_key").order("slot_number"); if (error) { setHomeMediaError("Home media table is not ready. Apply the Home Media Slots SQL migration."); return; } setHomeMediaSlots(data || []); setHomeMediaError(""); };

  const saveHomeMedia = async (sectionKey: "card" | "logo", slotNumber: number, file: File | null) => { const key = sectionKey + "-" + slotNumber; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) { setHomeMediaError("Choose a JPG, PNG or WebP image under 10 MB."); return; } setHomeMediaBusy(key); setHomeMediaError(""); setHomeMediaMessage(""); const { data: { user } } = await supabase.auth.getUser(); if (!user) { setHomeMediaError("Session expired. Sign in again."); setHomeMediaBusy(null); return; } const previous = homeMediaSlots.find(item => item.section_key === sectionKey && item.slot_number === slotNumber); const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-"); const path = `${user.id}/home-media/${sectionKey}/${slotNumber}/${crypto.randomUUID()}-${safeName}`; const { error: uploadError } = await supabase.storage.from("work-media").upload(path, file, { contentType: file.type, upsert: false }); if (uploadError) { setHomeMediaError("Image upload failed: " + uploadError.message); setHomeMediaBusy(null); return; } const imageUrl = supabase.storage.from("work-media").getPublicUrl(path).data.publicUrl; const { data, error } = await supabase.from("home_media_slots").upsert({ section_key: sectionKey, slot_number: slotNumber, image_url: imageUrl, storage_path: path, updated_at: new Date().toISOString() }, { onConflict: "section_key,slot_number" }).select("id,section_key,slot_number,image_url,storage_path").single(); if (error) { await supabase.storage.from("work-media").remove([path]); setHomeMediaError("Image uploaded but slot could not be saved: " + error.message); setHomeMediaBusy(null); return; } setHomeMediaSlots(current => [...current.filter(item => !(item.section_key === sectionKey && item.slot_number === slotNumber)), data].sort((a,b) => a.section_key.localeCompare(b.section_key) || a.slot_number-b.slot_number)); if (previous?.storage_path) await supabase.storage.from("work-media").remove([previous.storage_path]); setHomeMediaMessage(`${sectionKey === "card" ? "Card" : "Logo"} ${slotNumber} updated. Homepage will show the new image.`); setHomeMediaBusy(null); };

  const removeHomeMedia = async (sectionKey: "card" | "logo", slotNumber: number) => { const previous = homeMediaSlots.find(item => item.section_key === sectionKey && item.slot_number === slotNumber); if (!previous || !window.confirm(`Remove ${sectionKey} ${slotNumber} image?`)) return; const key = sectionKey + "-" + slotNumber; setHomeMediaBusy(key); setHomeMediaError(""); const { error } = await supabase.from("home_media_slots").delete().eq("section_key", sectionKey).eq("slot_number", slotNumber); if (error) setHomeMediaError(error.message); else { setHomeMediaSlots(current => current.filter(item => !(item.section_key === sectionKey && item.slot_number === slotNumber))); await supabase.storage.from("work-media").remove([previous.storage_path]); setHomeMediaMessage(`${sectionKey === "card" ? "Card" : "Logo"} ${slotNumber} image removed.`); } setHomeMediaBusy(null); };

  const loadProducts = async () => {
    const { data, error } = await supabase.from("products")
      .select("id,name,price,category,game,description,status,product_type,cover_image_url,created_at")
      .order("created_at", { ascending: false });
    if (!error) setPublishedProducts(data || []);
  };

  const loadRequests = async () => {
    const { data, error } = await supabase.from("project_requests")
      .select("id,customer_id,customer_name,email,service,game,requirements,deadline,status,reference_files,quoted_price,quote_message,quoted_at,responded_at,created_at")
      .order("created_at", { ascending: false });
    if (error) {
      // Keep incoming requests visible even when the quotation migration has
      // not yet been applied. The owner can still review the original brief.
      const fallback = await supabase.from("project_requests")
        .select("id,customer_id,customer_name,email,service,game,requirements,deadline,status,reference_files,created_at")
        .order("created_at", { ascending: false });
      if (fallback.error) {
        setRequestError("Could not load requests: " + fallback.error.message);
        setRequests([]);
        return;
      }
      setRequestError("Requests are loaded, but quotation fields are not installed yet. Run the Custom Order Quotations SQL migration to send prices.");
      const fallbackRows = (fallback.data || []).map(request => ({
        ...request, quoted_price: null, quote_message: null, quoted_at: null, responded_at: null
      }));
      setRequests(fallbackRows);
      return;
    }
    setRequestError("");
    const rows = data || [];
    setRequests(rows);
    setQuoteDrafts(current => {
      const next = { ...current };
      rows.forEach(request => {
        if (!next[request.id]) next[request.id] = {
          price: request.quoted_price == null ? "" : String(request.quoted_price),
          note: request.quote_message || ""
        };
      });
      return next;
    });
  };

  const load = async () => {
    if (!userId) { setNeedsLogin(true); setReady(true); return; }
    if (!["owner", "admin", "manager", "store_manager", "support"].includes(authRole || "")) {
      location.href = ["artist", "designer", "vfx_artist"].includes(authRole || "") ? "/artist" : "/customer";
      return;
    }
    setRole(authRole || "admin");
    setReady(true);

    const [clientResult, artistResult, projectResult, taskResult, productResult] = await Promise.all([
      supabase.from("clients").select("id,name").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,full_name").eq("role", "artist"),
      supabase.from("projects").select("id,client_id,title,status,created_at").order("created_at", { ascending: false }),
      supabase.from("tasks").select("id,project_id,artist_id,brief,status,deadline").order("deadline", { ascending: true }),
      supabase.from("products").select("id,name,price,category,game,description,status,product_type,cover_image_url,created_at").order("created_at", { ascending: false })
    ]);
    setClients(clientResult.data || []);
    setArtists(artistResult.data || []);
    setProjects(projectResult.data || []);
    setTasks(taskResult.data || []);
    setPublishedProducts(productResult.data || []);
    await Promise.all([loadRequests(), loadHomeMedia()]);
  };

  const sendRequestQuote = async (request: any) => {
    const draft = quoteDrafts[request.id];
    const amount = Number(draft?.price);
    if (!Number.isFinite(amount) || amount <= 0) {
      setRequestError("Enter a valid quotation amount greater than ₹0.");
      setRequestMessage("");
      return;
    }
    setRequestBusyId(request.id); setRequestError(""); setRequestMessage("");
    const { error } = await supabase.rpc("owner_quote_project_request", {
      target_request_id: request.id, quote_amount: amount, p_quote_message: draft?.note?.trim() || null
    });
    if (error) setRequestError(error.message || "Quotation could not be sent.");
    else { setRequestMessage("Price sent to the customer. They can accept or decline it from their workspace."); await loadRequests(); }
    setRequestBusyId(null);
  };

  const rejectCustomerRequest = async (request: any) => {
    const reason = quoteDrafts[request.id]?.note?.trim() || "";
    if (!window.confirm("Reject this custom order request? The customer will see this decision.")) return;
    setRequestBusyId(request.id); setRequestError(""); setRequestMessage("");
    const { error } = await supabase.rpc("owner_reject_project_request", { target_request_id: request.id, rejection_message: reason || null });
    if (error) setRequestError(error.message || "Request could not be rejected.");
    else { setRequestMessage("Custom order request rejected."); await loadRequests(); }
    setRequestBusyId(null);
  };

  const openRequestFile = async (path: string) => {
    const { data, error } = await supabase.storage.from("anyx-uploads").createSignedUrl(path, 300);
    if (error || !data?.signedUrl) { setRequestError("Reference file could not be opened. Check the anyx-uploads storage policy."); return; }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };
  useEffect(() => {
    if (!authReady) return;
    load().catch(() => { setNeedsLogin(true); setReady(true); });
  }, [supabase, authReady, authRole, userId]);

  const updateProduct = async (event: React.FormEvent) => { event.preventDefault(); if (!editingProduct) return; setSavingProduct(true); setManageError(""); const { error } = await supabase.from("products").update({ name: editingProduct.name, price: Number(editingProduct.price), category: editingProduct.category, game: editingProduct.game, description: editingProduct.description, status: editingProduct.status }).eq("id", editingProduct.id); if (error) setManageError(error.message); else { setEditingProduct(null); await loadProducts(); } setSavingProduct(false); };
  const changeProductStatus = async (productId: string, status: string) => {
    setManageError("");
    const { data, error } = await supabase.from("products").update({ status }).eq("id", productId).select("id,status").maybeSingle();
    if (error) { setManageError("Product status could not be changed: " + error.message); return; }
    if (!data) { setManageError("No product was updated. Check that your owner account has product-management permission."); return; }
    setPublishedProducts(current => current.map(item => item.id === productId ? { ...item, status: data.status } : item));
  };
  const deleteProduct = async (product: any) => {
    if (!window.confirm(`Remove "${product.name}" from the shop? Existing checkout and purchase history will be preserved.`)) return;
    setManageError("");
    const { data, error } = await supabase.from("products").update({ status: "archived" }).eq("id", product.id).select("id,status").maybeSingle();
    if (error) { setManageError("Product could not be removed: " + error.message); return; }
    if (!data) { setManageError("No product was archived. Check that your owner account has product-management permission."); return; }
    setPublishedProducts(current => current.map(item => item.id === product.id ? { ...item, status: "archived" } : item));
  };
  const manageableProducts = publishedProducts.filter(product =>
    (manageStatus === "all" || (manageStatus === "archived" ? product.status === "archived" : product.status !== "archived"))
    && (manageCategory === "All" || product.category === manageCategory)
    && `${product.name} ${product.category} ${product.game || ""}`.toLowerCase().includes(manageSearch.toLowerCase())
  );
  const assign = async (event: React.FormEvent) => { event.preventDefault(); const { data: { user } } = await supabase.auth.getUser(); const { data: project } = await supabase.from("projects").insert({ client_id: clientId, title, description: brief, created_by: user!.id, status: "assigned" }).select().single(); if (project) await supabase.from("tasks").insert({ project_id: project.id, artist_id: artistId, title, brief, status: "assigned", deadline: deadline || null }); setTitle(""); setBrief(""); setDeadline(""); load(); };
  const addProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    setProductError("");
    setDownloadProgress(null);
    setPublishing(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setProductError("Your studio session expired. Sign in again to publish."); setPublishing(false); return; }
    if (productCover && (!["image/jpeg", "image/png", "image/webp"].includes(productCover.type) || productCover.size > 10 * 1024 * 1024)) {
      setProductError("Use a JPG, PNG or WebP cover image under 10 MB."); setPublishing(false); return;
    }
    const oversized = productDownloads.find(file => file.size > 50 * 1024 * 1024);
    if (oversized) { setProductError(`“${oversized.name}” is larger than 50 MB. Each downloadable file must be 50 MB or smaller.`); setPublishing(false); return; }
    const { data: product, error } = await supabase.from("products").insert({
      name: productName, price: Number(price), category, game, product_type: productType,
      description: productType === "package" ? "Digital creative package." : "Digital creative asset pack.",
      status: productDownloads.length ? "draft" : "published"
    }).select("id").single();
    if (error || !product) { setProductError(error?.message || "Product could not be created."); setPublishing(false); return; }
    if (productCover) {
      const safeName = productCover.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${user.id}/products/${product.id}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage.from("work-media").upload(path, productCover, { contentType: productCover.type, upsert: false });
      if (uploadError) { setProductError("Product created, but cover image upload failed. Try again from the product editor."); setPublishing(false); return; }
      const coverImageUrl = supabase.storage.from("work-media").getPublicUrl(path).data.publicUrl;
      const { error: imageError } = await supabase.from("products").update({ cover_image_url: coverImageUrl }).eq("id", product.id);
      if (imageError) { setProductError("Product created, but image could not be linked. Apply the product cover image database migration, then re-publish."); setPublishing(false); return; }
    }
    if (productDownloads.length) {
      const { data: { session } } = await supabase.auth.getSession();
      const storageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (!session?.access_token || !storageUrl || !publicKey) { setProductError("Your session or Supabase Storage configuration is unavailable. Sign in again."); setPublishing(false); return; }
      const totalBytes = productDownloads.reduce((sum, file) => sum + file.size, 0);
      let completedBytes = 0;
      const uploaded: { name: string; file_path: string; sort_order: number }[] = [];
      const uploadedPaths: string[] = [];
      try {
        for (let index = 0; index < productDownloads.length; index++) {
          const file = productDownloads[index];
          const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
          const downloadPath = `${user.id}/${product.id}/${crypto.randomUUID()}-${safeFileName}`;
          const extension = file.name.split(".").pop()?.toLowerCase() || "";
          const archiveMime = extension === "rar" ? "application/vnd.rar" : extension === "zip" ? "application/zip" : "";
          const contentType = archiveMime || file.type || "application/octet-stream";
          await new Promise<void>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            const encodedPath = downloadPath.split("/").map(segment => encodeURIComponent(segment)).join("/");
            xhr.open("POST", `${storageUrl}/storage/v1/object/product-downloads/${encodedPath}`);
            xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
            xhr.setRequestHeader("apikey", publicKey);
            xhr.setRequestHeader("Content-Type", contentType);
            xhr.setRequestHeader("x-upsert", "false");
            xhr.upload.onprogress = event => {
              if (event.lengthComputable) {
                const loaded = completedBytes + event.loaded;
                setDownloadProgress({ loaded, total: totalBytes, percent: Math.min(100, Math.round(loaded / totalBytes * 100)), fileIndex: index + 1, fileCount: productDownloads.length, fileName: file.name });
              }
            };
            xhr.onload = () => {
              if (xhr.status >= 200 && xhr.status < 300) resolve();
              else { try { const body = JSON.parse(xhr.responseText); reject(new Error(body.message || body.error || `Storage upload failed (HTTP ${xhr.status})`)); } catch { reject(new Error(`Storage upload failed (HTTP ${xhr.status})`)); } }
            };
            xhr.onerror = () => reject(new Error("Network error while uploading to Supabase Storage."));
            xhr.onabort = () => reject(new Error("Upload was cancelled."));
            xhr.send(file);
          });
          completedBytes += file.size;
          uploadedPaths.push(downloadPath);
          uploaded.push({ name: file.name, file_path: downloadPath, sort_order: index });
          setDownloadProgress({ loaded: completedBytes, total: totalBytes, percent: Math.round(completedBytes / totalBytes * 100), fileIndex: index + 1, fileCount: productDownloads.length, fileName: file.name });
        }
      } catch (uploadException) {
        if (uploadedPaths.length) await supabase.storage.from("product-downloads").remove(uploadedPaths);
        const message = uploadException instanceof Error ? uploadException.message : String(uploadException);
        setProductError("Download upload failed. Product remains a draft. " + message);
        setDownloadProgress(null); setPublishing(false); return;
      }
      const { error: itemError } = await supabase.from("product_items").insert(uploaded.map(file => ({ ...file, product_id: product.id })));
      if (itemError) {
        await supabase.storage.from("product-downloads").remove(uploadedPaths);
        setProductError("Files uploaded, but download records could not be saved. Product remains a draft: " + itemError.message);
        setDownloadProgress(null); setPublishing(false); return;
      }
      const { error: publishError } = await supabase.from("products").update({ status: "published" }).eq("id", product.id);
      if (publishError) { setProductError("All files uploaded, but product could not be published. It remains a draft: " + publishError.message); setPublishing(false); return; }
    }
    if (productType === "package" && packageItems.trim()) {
      await supabase.from("product_items").insert(packageItems.split("\n").map((name, index) => ({ product_id: product.id, name: name.trim(), sort_order: index })).filter(item => item.name));
    }
    setProductName(""); setPrice(""); setPackageItems(""); setProductCover(null); setProductDownloads([]); setDownloadProgress(null); setPublishing(false); loadProducts();
  };

  if (!ready) return <main className="min-h-screen grid place-items-center"><span className="muted">Loading ANYX Control Center...</span></main>;
  if (needsLogin) return <main className="admin-login-shell"><section><span className="section-label">Restricted access</span><ShieldCheck size={28}/><h1>ANYX Control Center</h1><p>Sign in with the Google account assigned an owner, admin or studio management role.</p><LoginButton next="/admin" label="Continue with Google"/><small><LockKeyhole size={14}/> Customer accounts cannot access this workspace.</small></section></main>;
  const workspace = role === "owner" ? "Owner workspace" : role === "admin" ? "Admin workspace" : "Studio workspace";
  const trackedProject = projects.find(project => project.id === trackedProjectId);
  const trackedTask = tasks.find(task => task.project_id === trackedProjectId);
  const taskProgress: Record<string, number> = { assigned: 20, in_progress: 55, submitted: 80, revision: 65, completed: 100 };
  const trackedArtist = trackedTask ? artists.find(artist => artist.id === trackedTask.artist_id) : null;
  const trackedClient = trackedProject ? clients.find(client => client.id === trackedProject.client_id) : null;
  return <main className="control-shell"><div className="container py-7">
    <header className="control-head"><div><span className="section-label">{workspace}</span><h1>ANYX Control Center</h1><p>{role === "owner" ? "Lead the team, roles, projects and storefront." : "Manage assigned studio operations and project delivery."}</p></div><div className="flex items-center gap-2"><button className="icon-button" aria-label="Notifications"><Bell size={17} /></button><LogoutButton /></div></header>
    <nav className="control-nav"><span className="is-active">Overview</span><span>Projects</span><span>Customers</span><span>Orders</span><span>Products</span><span>{role === "owner" ? "Team roles" : "Team"}</span><span>Analytics</span><span>Activity</span></nav>
    <section className="control-stats">{[["Customers", clients.length, Users], ["Active projects", projects.length, ClipboardList], ["Published assets", publishedProducts.length, Package], ["New requests", requests.filter(request => request.status === "requested").length, Bell]].map(([label, value, Icon]: any) => <div className="control-stat" key={label}><Icon size={18} /><b>{value}</b><span>{label}</span></div>)}</section>
    <OwnerTeamManager currentRole={role === "owner" ? "owner" : "admin"} />
    {role === "owner" && <section className="manage-products-panel" style={{ marginTop: 18 }}>
      <div className="manage-products-heading"><div><span className="section-label">Homepage visuals</span><h2>Manage Home Cards & Logos</h2><p>Fixed image slots. Upload or replace an image; empty slots stay hidden on the homepage.</p></div><span className="manage-product-count">{homeMediaSlots.length}/43 filled</span></div>
      {homeMediaError && <p className="owner-team-error">{homeMediaError}</p>}{homeMediaMessage && <p className="custom-orders-success">{homeMediaMessage}</p>}
      <div style={{ marginTop: 20 }}><h3 style={{ fontWeight: 900, marginBottom: 10 }}>Cards · 1 to 18</h3><div className="manage-products-list">{Array.from({length:18},(_,index)=>{const slot=index+1;const item=homeMediaSlots.find(entry=>entry.section_key==="card"&&entry.slot_number===slot);const key="card-"+slot;return <article className="manage-product-row" key={key}><div className="manage-product-thumb">{item?<img src={item.image_url} alt=""/>:<ImagePlus size={20}/>}</div><div className="manage-product-main"><b>Card {slot}</b><span>{item?"Image uploaded":"Empty slot"}</span></div><label className="manage-product-actions" style={{ cursor:"pointer" }}><input type="file" accept="image/jpeg,image/png,image/webp" style={{ display:"none" }} disabled={homeMediaBusy===key} onChange={event=>{const file=event.target.files?.[0]||null;void saveHomeMedia("card",slot,file);event.currentTarget.value="";}}/><span className="btn btn-secondary" style={{ display:"inline-flex",alignItems:"center",gap:6 }}>{homeMediaBusy===key?"Saving…":item?"Replace":"Upload"}</span></label>{item&&<button type="button" className="danger" disabled={homeMediaBusy===key} onClick={()=>void removeHomeMedia("card",slot)}><Trash2 size={15}/> Remove</button>}</article>})}</div></div>
      <div style={{ marginTop: 24 }}><h3 style={{ fontWeight: 900, marginBottom: 10 }}>Logos · 1 to 25</h3><div className="manage-products-list">{Array.from({length:25},(_,index)=>{const slot=index+1;const item=homeMediaSlots.find(entry=>entry.section_key==="logo"&&entry.slot_number===slot);const key="logo-"+slot;return <article className="manage-product-row" key={key}><div className="manage-product-thumb">{item?<img src={item.image_url} alt=""/>:<ImagePlus size={20}/>}</div><div className="manage-product-main"><b>Logo {slot}</b><span>{item?"Image uploaded":"Empty slot"}</span></div><label className="manage-product-actions" style={{ cursor:"pointer" }}><input type="file" accept="image/jpeg,image/png,image/webp" style={{ display:"none" }} disabled={homeMediaBusy===key} onChange={event=>{const file=event.target.files?.[0]||null;void saveHomeMedia("logo",slot,file);event.currentTarget.value="";}}/><span className="btn btn-secondary" style={{ display:"inline-flex",alignItems:"center",gap:6 }}>{homeMediaBusy===key?"Saving…":item?"Replace":"Upload"}</span></label>{item&&<button type="button" className="danger" disabled={homeMediaBusy===key} onClick={()=>void removeHomeMedia("logo",slot)}><Trash2 size={15}/> Remove</button>}</article>})}</div></div>
    </section>}
    {role === "owner" && <section className="manage-products-panel">
      <div className="manage-products-heading"><div><span className="section-label">Storefront inventory</span><h2>Manage Products</h2><p>Filter by category, update product details and control what customers can see.</p></div><span className="manage-product-count">{manageableProducts.length} products shown</span></div>
      <div className="manage-products-toolbar"><label className="manage-products-search"><Search size={16}/><input value={manageSearch} onChange={event => setManageSearch(event.target.value)} placeholder="Search product or game"/></label><select className="input" value={manageCategory} onChange={event => setManageCategory(event.target.value)}><option value="All">All categories</option>{shopCategories.map(item => <option key={item}>{item}</option>)}</select><select className="input" aria-label="Filter product status" value={manageStatus} onChange={event => setManageStatus(event.target.value)}><option value="active">Active products</option><option value="archived">Archived products</option><option value="all">All statuses</option></select></div>
      {manageError && <p className="owner-team-error">{manageError}</p>}
      <div className="manage-products-list">{manageableProducts.map(product => <article className="manage-product-row" key={product.id}>
        <div className="manage-product-thumb">{product.cover_image_url ? <img src={product.cover_image_url} alt=""/> : <Package size={20}/>}</div>
        <div className="manage-product-main"><b>{product.name}</b><span>{product.category} · {product.game || "General"} · ₹{Number(product.price).toLocaleString("en-IN")}</span></div>
        <label className="manage-status"><span>Status</span><select value={product.status || "draft"} onChange={event => void changeProductStatus(product.id, event.target.value)}><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label>
        <div className="manage-product-actions"><button type="button" onClick={() => { setManageError(""); setEditingProduct({ ...product }); }} aria-label={`Edit ${product.name}`}><Pencil size={16}/> Edit</button><button type="button" className="danger" onClick={() => void deleteProduct(product)} aria-label={`Archive ${product.name}`}><Trash2 size={16}/> Archive</button></div>
      </article>)}{!manageableProducts.length && <div className="empty-state"><h3>{manageStatus === "archived" ? "No archived products." : "No products found."}</h3><p>Change the filters or publish a new product.</p></div>}</div>
    </section>}
    {editingProduct && <div className="manage-product-overlay" onClick={() => setEditingProduct(null)}><section className="manage-product-editor" role="dialog" aria-modal="true" aria-labelledby="edit-product-title" onClick={event => event.stopPropagation()}><header><div><span className="section-label">Inventory editor</span><h2 id="edit-product-title">Edit product</h2></div><button type="button" onClick={() => setEditingProduct(null)} aria-label="Close editor"><X size={20}/></button></header><form onSubmit={updateProduct} className="space-y-3"><label>Product name<input className="input" required value={editingProduct.name} onChange={event => setEditingProduct({ ...editingProduct, name: event.target.value })}/></label><label>Price (INR)<input className="input" required type="number" min="0" value={editingProduct.price} onChange={event => setEditingProduct({ ...editingProduct, price: event.target.value })}/></label><label>Category<select className="input" value={editingProduct.category} onChange={event => setEditingProduct({ ...editingProduct, category: event.target.value })}>{shopCategories.map(item => <option key={item}>{item}</option>)}</select></label><label>Game<select className="input" value={editingProduct.game || games[0]} onChange={event => setEditingProduct({ ...editingProduct, game: event.target.value })}>{games.map(item => <option key={item}>{item}</option>)}</select></label><label>Description<textarea className="input min-h-24" value={editingProduct.description || ""} onChange={event => setEditingProduct({ ...editingProduct, description: event.target.value })}/></label><label>Status<select className="input" value={editingProduct.status || "draft"} onChange={event => setEditingProduct({ ...editingProduct, status: event.target.value })}><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label>{manageError && <p className="owner-team-error">{manageError}</p>}<button className="btn btn-primary w-full" disabled={savingProduct}>{savingProduct ? "Saving…" : <><Save size={16}/> Save changes</>}</button></form></section></div>}
    <section className="custom-orders-panel">
      <div className="custom-orders-heading">
        <div><span className="section-label">Customer custom orders</span><h2>Custom Order Requests</h2><p>Review each brief, decide the price and send a quotation to the customer.</p></div>
        <span className="custom-orders-count">{requests.filter(request => ["requested", "reviewing", "quoted"].includes(request.status)).length} awaiting action</span>
      </div>
      {requestError && <p className="custom-orders-error">{requestError}</p>}
      {requestMessage && <p className="custom-orders-success"><CheckCircle2 size={16}/>{requestMessage}</p>}
      <div className="custom-orders-list">
        {requests.map(request => {
          const files = Array.isArray(request.reference_files) ? request.reference_files : [];
          const draft = quoteDrafts[request.id] || { price: request.quoted_price == null ? "" : String(request.quoted_price), note: request.quote_message || "" };
          const canQuote = ["requested", "reviewing", "quoted"].includes(request.status);
          return <article className="custom-order-card" key={request.id}>
            <header className="custom-order-card-head">
              <div><span className="custom-order-id">CUSTOM REQUEST · {new Date(request.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span><h3>{request.customer_name}</h3><p>{request.service} · {request.game || "General"}</p></div>
              <span className={"custom-order-status status-" + request.status}>{request.status.replace(/_/g, " ")}</span>
            </header>
            <div className="custom-order-brief"><span>Customer brief</span><p>{request.requirements}</p></div>
            <div className="custom-order-details"><span><b>Email</b>{request.email || "Not provided"}</span><span><b>Deadline</b>{request.deadline || "Flexible / not specified"}</span></div>
            {files.length > 0 && <div className="custom-order-files"><b><FileText size={15}/> Reference files</b>{files.map((file: any, index: number) => <button type="button" key={file.path || index} onClick={() => void openRequestFile(file.path)}><ExternalLink size={13}/>{file.name || "Open reference"}</button>)}</div>}
            {canQuote ? <div className="custom-order-quote">
              <div><span className="custom-order-quote-label">Your quotation</span><label>Set project price (INR)<input className="input" type="number" min="1" step="1" placeholder="e.g. 1500" value={draft.price} onChange={event => setQuoteDrafts(current => ({ ...current, [request.id]: { ...draft, price: event.target.value } }))}/></label></div>
              <label>Message / scope clarification<textarea className="input" rows={2} placeholder="What is included in this price? Any delivery details..." value={draft.note} onChange={event => setQuoteDrafts(current => ({ ...current, [request.id]: { ...draft, note: event.target.value } }))}/></label>
              <div className="custom-order-actions"><button type="button" className="custom-order-send" disabled={requestBusyId === request.id} onClick={() => void sendRequestQuote(request)}><Send size={15}/>{requestBusyId === request.id ? "Sending…" : request.status === "quoted" ? "Update & resend price" : "Send price to customer"}</button><button type="button" className="custom-order-reject" disabled={requestBusyId === request.id} onClick={() => void rejectCustomerRequest(request)}><XCircle size={15}/>Reject request</button></div>
            </div> : <div className="custom-order-quote-result"><b>{request.status === "accepted" ? "Customer accepted the quotation" : request.status === "declined" ? "Customer declined the quotation" : request.status === "rejected" ? "Request rejected by studio" : "Request status"}</b>{request.quoted_price != null && <strong>₹{Number(request.quoted_price).toLocaleString("en-IN")}</strong>}{request.quote_message && <p>{request.quote_message}</p>}</div>}
          </article>;
        })}
        {!requests.length && !requestError && <div className="custom-orders-empty"><FileText size={25}/><h3>No custom order requests yet</h3><p>New customer briefs will appear here as soon as they are submitted.</p></div>}
      </div>
    </section>
    <section className="control-grid"><Panel title="Assign project"><form onSubmit={assign} className="space-y-3"><div className="assignment-flow"><span>Project</span><span>Assign employee</span><span>Deadline</span></div><select className="input" required value={clientId} onChange={event => setClientId(event.target.value)}><option value="">Select customer</option>{clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}</select><select className="input" required value={artistId} onChange={event => setArtistId(event.target.value)}><option value="">Select designer / artist</option>{artists.map(artist => <option key={artist.id} value={artist.id}>{artist.full_name || artist.id}</option>)}</select><input className="input" required placeholder="Project title" value={title} onChange={event => setTitle(event.target.value)} /><textarea className="input min-h-24" required placeholder="Sanitized requirements" value={brief} onChange={event => setBrief(event.target.value)} /><input className="input" type="date" value={deadline} onChange={event => setDeadline(event.target.value)} /><button className="btn btn-primary w-full">Assign project</button></form></Panel><Panel title="Publish product or package"><form onSubmit={addProduct} className="space-y-3"><input className="input" required placeholder="Product / package name" value={productName} onChange={event => setProductName(event.target.value)} /><select className="input" value={productType} onChange={event => setProductType(event.target.value as "product" | "package")}><option value="product">Single product</option><option value="package">Package / bundle</option></select><select className="input" value={category} onChange={event => setCategory(event.target.value)}>{shopCategories.map(item => <option key={item}>{item}</option>)}</select><select className="input" value={game} onChange={event => setGame(event.target.value)}>{games.map(item => <option key={item}>{item}</option>)}</select><input className="input" required type="number" min="0" placeholder="Price INR" value={price} onChange={event => setPrice(event.target.value)} /><label className="admin-product-image"><ImagePlus size={18}/><span>Product cover image <small>JPG, PNG or WebP · up to 10 MB</small></span><input className="input" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => { setProductCover(event.target.files?.[0] || null); setProductError(""); }} /><b>{productCover ? productCover.name : "No image selected"}</b></label><label className="admin-product-image"><FileText size={18}/><span>Downloadable files <small>ZIP, RAR, PDF, PNG, JPG or MP4 · up to 50 MB each · delivered after purchase</small></span><input className="input" type="file" multiple accept=".zip,.rar,.pdf,.png,.jpg,.jpeg,.mp4,application/zip,application/x-zip-compressed,application/vnd.rar,application/x-rar-compressed,application/pdf,image/png,image/jpeg,video/mp4" onChange={event => { const selected = Array.from(event.target.files || []); setProductDownloads(current => [...current, ...selected].filter((file, index, all) => all.findIndex(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified) === index)); setProductError(""); event.currentTarget.value = ""; }} /><b>{productDownloads.length ? `${productDownloads.length} file(s) selected` : "No downloadable files selected"}</b></label>{productDownloads.length > 0 && <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3 text-sm"><div className="space-y-2">{productDownloads.map((file, index) => <div key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center justify-between gap-3"><span className="min-w-0 truncate">{file.name} <small className="text-zinc-500">({(file.size / (1024 * 1024)).toFixed(1)} MB)</small></span><button type="button" className="text-xs font-semibold text-red-600" disabled={publishing} onClick={() => setProductDownloads(current => current.filter((_, fileIndex) => fileIndex !== index))}>Remove</button></div>)}</div></div>}{downloadProgress && <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-sm" role="status" aria-live="polite"><div className="mb-2 flex items-center justify-between gap-3"><b>Uploading {downloadProgress.fileIndex}/{downloadProgress.fileCount}: {downloadProgress.fileName}</b><strong>{downloadProgress.percent}%</strong></div><div className="h-2 overflow-hidden rounded-full bg-violet-100"><div className="h-full rounded-full bg-violet-600 transition-[width] duration-150" style={{ width: `${downloadProgress.percent}%` }} /></div><div className="mt-2 flex justify-between gap-3 text-xs text-zinc-600"><span>{(downloadProgress.loaded / (1024 * 1024)).toFixed(1)} MB uploaded</span><span>of {(downloadProgress.total / (1024 * 1024)).toFixed(1)} MB total</span></div></div>}{productType === "package" && <textarea className="input min-h-24" placeholder="Package items, one per line" value={packageItems} onChange={event => setPackageItems(event.target.value)} />}{productError && <p className="owner-team-error">{productError}</p>}<button disabled={publishing} className="btn btn-secondary w-full">{publishing ? "Publishing…" : "Publish to shop"}</button></form></Panel></section>
    <section className="activity-panel"><div className="flex justify-between gap-4 items-end"><div><span className="section-label">Project pipeline</span><h2>Live production queue</h2></div><span className="text-xs text-zinc-500">{projectStages.join(" → ")}</span></div><div className="project-list">{projects.slice(0, 8).map(project => { const task = tasks.find(item => item.project_id === project.id); const progress = taskProgress[task?.status] || 0; return <div className="project-row" key={project.id}><div><b>{project.title}</b><span>{task?.status || project.status || "requested"} · {progress}%</span></div><button className="project-track" onClick={() => setTrackedProjectId(project.id)}>Track project <span>→</span></button></div>})}{!projects.length && <div className="empty-state"><h3>No projects assigned yet.</h3><p>Assigned projects will appear here.</p></div>}</div>{trackedProject && <section className="project-tracker" aria-live="polite"><div className="project-tracker-head"><div><span className="section-label">Project tracker</span><h3>{trackedProject.title}</h3></div><button aria-label="Close project tracking" className="icon-button" onClick={() => setTrackedProjectId(null)}>×</button></div><div className="project-progress"><div><b>{taskProgress[trackedTask?.status] || 0}% complete</b><span>{trackedTask?.status?.replace("_", " ") || trackedProject.status || "Requested"}</span></div><i><em style={{ width: `${taskProgress[trackedTask?.status] || 0}%` }} /></i></div><div className="project-tracker-grid"><div><small>Assigned to</small><b>{trackedArtist?.full_name || "Unassigned"}</b></div><div><small>Customer</small><b>{trackedClient?.name || "Not linked"}</b></div><div><small>Deadline</small><b>{trackedTask?.deadline ? new Date(`${trackedTask.deadline}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No deadline"}</b></div><div><small>Current stage</small><b>{trackedTask?.status?.replace("_", " ") || trackedProject.status || "Requested"}</b></div></div>{trackedTask?.brief && <p className="project-tracker-brief">{trackedTask.brief}</p>}</section>}</section>
  </div></main>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <section className="control-panel"><h2>{title}</h2>{children}</section>; }
