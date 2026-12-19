import { api } from "@/lib/auth";

export const regex = (q) => ({ $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });

// Runs a query with ?page=&limit= (limit=all returns up to 5000 for dropdown pickers).
export async function paginate(query, Model, filter, sp, defaultLimit = 25) {
  const all = sp.get("limit") === "all";
  const limit = all ? 5000 : Math.min(Math.max(parseInt(sp.get("limit")) || defaultLimit, 1), 200);
  const total = await Model.countDocuments(filter);
  const pages = Math.max(Math.ceil(total / limit), 1);
  const page = all ? 1 : Math.min(Math.max(parseInt(sp.get("page")) || 1, 1), pages);
  const items = await query.skip((page - 1) * limit).limit(limit).lean();
  return { items, total, page, pages };
}

// Generic list/create/get/update/delete handlers for a mongoose model.
export function crud(Model, { searchFields = [], populate, sort = { createdAt: -1 } } = {}) {
  const list = api(async (req) => {
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q")?.trim();
    const filter = q ? { $or: searchFields.map((f) => ({ [f]: regex(q) })) } : {};
    let query = Model.find(filter).sort(sort);
    if (sp.get("fields")) query = query.select(sp.get("fields"));
    if (populate) query = query.populate(populate);
    return Response.json(await paginate(query, Model, filter, sp));
  });

  const create = api(async (req) => {
    const doc = await Model.create(await req.json());
    return Response.json(doc, { status: 201 });
  });

  const get = api(async (_req, { id }) => {
    let query = Model.findById(id);
    if (populate) query = query.populate(populate);
    const doc = await query.lean();
    return doc ? Response.json(doc) : Response.json({ error: "Not found" }, { status: 404 });
  });

  const update = api(async (req, { id }) => {
    const doc = await Model.findByIdAndUpdate(id, await req.json(), { new: true, runValidators: true });
    return doc ? Response.json(doc) : Response.json({ error: "Not found" }, { status: 404 });
  });

  const remove = api(async (_req, { id }) => {
    await Model.findByIdAndDelete(id);
    return Response.json({ ok: true });
  });

  return { list, create, get, update, remove };
}
