import { db } from '../storage/db.js';
// GET /api/categories
export const getCategories = async (_req, res) => {
    try {
        const categories = await db.categories.getAll();
        res.json({ success: true, count: categories.length, data: categories });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch categories', error });
    }
};
// GET /api/categories/:slug
export const getCategoryBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const category = await db.categories.getBySlug(slug);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        const allProducts = await db.products.getAll();
        const products = allProducts.filter((p) => p.category === slug);
        res.json({
            success: true,
            data: {
                ...category,
                products,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch category', error });
    }
};
// POST /api/categories (Admin)
export const createCategory = async (req, res) => {
    try {
        const body = req.body;
        if (!body.nameBn) {
            return res.status(400).json({ success: false, message: 'nameBn is required' });
        }
        const slug = body.slug ||
            (body.nameEn
                ? body.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                : `category-${Date.now()}`);
        const saved = await db.categories.create({
            id: body.id || `cat-${Date.now()}`,
            slug,
            nameBn: body.nameBn,
            nameEn: body.nameEn || body.nameBn,
            image: body.image || 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
            itemCount: Number(body.itemCount || 0),
            descriptionBn: body.descriptionBn || '',
            tagline: body.tagline || '',
        });
        if (!saved) {
            return res.status(500).json({ success: false, message: 'Failed to create category in database' });
        }
        res.status(201).json({ success: true, message: 'Category created successfully', data: saved });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create category', error });
    }
};
// PUT /api/categories/:id (Admin)
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await db.categories.update(id, req.body);
        if (!updated) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        res.json({ success: true, message: 'Category updated successfully', data: updated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update category', error });
    }
};
// DELETE /api/categories/:id (Admin)
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await db.categories.delete(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Category not found or could not be deleted' });
        }
        res.json({ success: true, message: 'Category deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete category', error });
    }
};
