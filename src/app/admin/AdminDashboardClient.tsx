'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Eye,
  Trash2,
  Edit,
  Upload,
  X,
  Loader2,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  MapPin,
  Clock,
  User,
  Users,
  UserPlus,
  KeyRound,
  Mail,
  Phone,
  FolderPlus,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { formatPrice } from '@/lib/utils';
import AdminShippingSection from '@/components/admin/AdminShippingSection';

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  status: string;
  isActive: boolean;
  isBundle: boolean;
  price: number;
  originalPrice: number;
  discount: number;
  category: { id: string; name: string; slug: string };
  subCategory: string | null;
  stockCount: number;
  availableStock: number;
  reserved: number;
  lowStockAlert: number;
  badge: string | null;
  featured: boolean;
  description: string;
  images: string[];
  features: string[];
  specifications: Record<string, string>;
  updatedAt: string;
}

export interface AdminOrderItem {
  id: string;
  productId: string | null;
  productName: string;
  sku: string | null;
  slug: string | null;
  isBundle: boolean;
  image: string;
  price: number;
  quantity: number;
  itemTotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  shipping: number;
  tax: number;
  grandTotal: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: {
    paymentMethod?: string;
    paymentMethodType?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    paymentDate?: string;
    refundStatus?: string;
    refundDate?: string;
    gateway?: string;
    mode?: string;
    paymentFailureReason?: string;
    failedAt?: string;
    landmark?: string;
    customerPhone?: string;
    customerName?: string;
    courierPartner?: string | null;
    trackingNumber?: string | null;
    [key: string]: unknown;
  };
  createdAt: string;
  updatedAt: string;
  shippingAddress?: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    state: string;
    pincode: string;
  } | null;
  shipment?: {
    id: string;
    shiprocketOrderId: string | null;
    shipmentId: string | null;
    awbCode: string | null;
    courierName: string | null;
    trackingUrl: string | null;
    shipmentStatus: string;
    rawStatus: string | null;
    pickupStatus: string;
    labelUrl: string | null;
    manifestUrl: string | null;
    syncStatus: string;
    lastError: string | null;
  } | null;
  items: AdminOrderItem[];
}

export interface AdminTeamUser {
  id: string;
  email: string;
  phone: string | null;
  role: string;
  fullName: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  isCurrentAdmin: boolean;
}

interface Props {
  adminUser: { id: string; email: string; role: string };
  initialProducts: AdminProduct[];
  categories: { id: string; name: string; slug: string }[];
}

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-purple-100 text-purple-800',
};

export default function AdminDashboardClient({
  adminUser,
  initialProducts,
  categories,
}: Props) {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'shipping' | 'team'>('products');

  // Categories dynamic state
  const [categoriesList, setCategoriesList] = useState(categories);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDescription, setNewCatDescription] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState('');

  // Products state
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Orders state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderDateFilter, setOrderDateFilter] = useState<string>('all');
  const [selectedOrderModal, setSelectedOrderModal] = useState<AdminOrder | null>(null);
  const [isUpdatingOrderStatus, setIsUpdatingOrderStatus] = useState<string | null>(null);
  const [orderMetrics, setOrderMetrics] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0,
  });

  // Team & Reseller Management state
  const [adminUsers, setAdminUsers] = useState<AdminTeamUser[]>([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [createAdminModalOpen, setCreateAdminModalOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminFirstName, setNewAdminFirstName] = useState('');
  const [newAdminLastName, setNewAdminLastName] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminError, setNewAdminError] = useState('');
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);
  const [deleteAdminTarget, setDeleteAdminTarget] = useState<AdminTeamUser | null>(null);
  const [isDeletingAdmin, setIsDeletingAdmin] = useState(false);

  // Modal states for products
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isEditingNew, setIsEditingNew] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);

  // Delete dialog state
  const [deleteDialogProduct, setDeleteDialogProduct] = useState<AdminProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form states for products
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategoryId, setFormCategoryId] = useState(categories[0]?.id || '');
  const [formSubCategory, setFormSubCategory] = useState('');
  const [formPrice, setFormPrice] = useState<number>(499);
  const [formOriginalPrice, setFormOriginalPrice] = useState<number>(799);
  const [formStockCount, setFormStockCount] = useState<number>(20);
  const [formLowStockAlert, setFormLowStockAlert] = useState<number>(5);
  const [formStatus, setFormStatus] = useState<string>('published');
  const [formBadge, setFormBadge] = useState<string>('');
  const [formFeatured, setFormFeatured] = useState<boolean>(false);
  const [formDescription, setFormDescription] = useState('');
  const [formFeatures, setFormFeatures] = useState<string>('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formImages, setFormImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Toast notification
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch orders from API
  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const q = new URLSearchParams();
      if (orderSearch.trim()) q.set('search', orderSearch.trim());
      if (orderStatusFilter !== 'all') q.set('status', orderStatusFilter);
      if (orderDateFilter !== 'all') q.set('date', orderDateFilter);

      const res = await fetch(`/api/admin/orders?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        if (data.metrics) setOrderMetrics(data.metrics);
      }
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setOrdersLoading(false);
    }
  }, [orderSearch, orderStatusFilter, orderDateFilter]);

  // Load orders when switching to orders tab or filter changes
  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab, fetchOrders]);

  // Fetch admin & reseller users from API
  const fetchAdminUsers = useCallback(async () => {
    setAdminUsersLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data.users || []);
      }
    } catch (err) {
      console.error('Failed to fetch admin users', err);
    } finally {
      setAdminUsersLoading(false);
    }
  }, []);

  // Load team only when switching to team tab for instant admin console load
  useEffect(() => {
    if (activeTab === 'team') {
      fetchAdminUsers();
    }
  }, [activeTab, fetchAdminUsers]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewAdminError('');
    if (!newAdminEmail.trim()) {
      setNewAdminError('Email address is required.');
      return;
    }
    if (!newAdminPassword || newAdminPassword.length < 8) {
      setNewAdminError('Password must be at least 8 characters long.');
      return;
    }

    setIsCreatingAdmin(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newAdminEmail.trim(),
          password: newAdminPassword,
          firstName: newAdminFirstName.trim(),
          lastName: newAdminLastName.trim(),
          phone: newAdminPhone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create admin profile');
      }

      showToast('success', data.message || 'New Reseller / Admin account created successfully!');
      setCreateAdminModalOpen(false);
      setNewAdminEmail('');
      setNewAdminPassword('');
      setNewAdminFirstName('');
      setNewAdminLastName('');
      setNewAdminPhone('');
      fetchAdminUsers();
    } catch (err: unknown) {
      setNewAdminError(err instanceof Error ? err.message : 'Error creating admin profile');
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  const handleConfirmDeleteAdmin = async () => {
    if (!deleteAdminTarget) return;
    setIsDeletingAdmin(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteAdminTarget.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to remove admin profile');
      }
      showToast('success', data.message || 'Admin profile removed successfully.');
      setDeleteAdminTarget(null);
      fetchAdminUsers();
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Failed to remove admin');
    } finally {
      setIsDeletingAdmin(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      setCategoryError('Category name is required');
      return;
    }
    setIsCreatingCategory(true);
    setCategoryError('');
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCatName.trim(),
          slug: newCatSlug.trim() || undefined,
          description: newCatDescription.trim() || undefined,
          icon: newCatIcon.trim() || '📦',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCategoryError(data.error || 'Failed to create category');
        setIsCreatingCategory(false);
        return;
      }
      setCategoriesList((prev) => [...prev, data.category]);
      setFormCategoryId(data.category.id);
      showToast('success', `Category "${data.category.name}" created successfully!`);
      setCategoryModalOpen(false);
      setNewCatName('');
      setNewCatSlug('');
      setNewCatDescription('');
      setNewCatIcon('📦');
    } catch (err: unknown) {
      setCategoryError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsCreatingCategory(false);
    }
  };

  // Refresh products list
  const refreshProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      if (res.ok) {
        const data = await res.json();
        if (data.products) setProducts(data.products);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategoriesList(data.categories);
        }
      }
    } catch (err) {
      console.error('Failed to refresh products', err);
    }
  };

  // Update order status handler
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatusOrUpdates: string | { status?: string; paymentStatus?: string }
  ) => {
    setIsUpdatingOrderStatus(orderId);
    const payload =
      typeof newStatusOrUpdates === 'string'
        ? { status: newStatusOrUpdates }
        : newStatusOrUpdates;

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        showToast(
          'success',
          payload.status === 'cancelled'
            ? 'Order cancelled and inventory restored successfully.'
            : payload.paymentStatus
            ? `Payment status updated to "${payload.paymentStatus}".`
            : `Order status updated to "${payload.status}".`
        );
        fetchOrders();
        refreshProducts();
        if (selectedOrderModal && selectedOrderModal.id === orderId) {
          setSelectedOrderModal((prev) =>
            prev
              ? {
                  ...prev,
                  ...(payload.status ? { status: payload.status } : {}),
                  ...(payload.paymentStatus ? { paymentStatus: payload.paymentStatus } : {}),
                }
              : null
          );
        }
      } else {
        showToast('error', data.error || 'Failed to update order');
      }
    } catch {
      showToast('error', 'Network error updating order status');
    } finally {
      setIsUpdatingOrderStatus(null);
    }
  };

  // Products Metrics calculation
  const totalProducts = products.length;
  const publishedCount = products.filter((p) => p.status === 'published').length;
  const lowStockCount = products.filter(
    (p) => p.availableStock > 0 && p.availableStock <= p.lowStockAlert
  ).length;
  const outOfStockCount = products.filter((p) => p.availableStock <= 0).length;
  const bundleCount = products.filter((p) => p.isBundle).length;

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (statusFilter === 'published' && p.status !== 'published') return false;
      if (statusFilter === 'draft' && p.status !== 'draft') return false;
      if (statusFilter === 'archived' && p.status !== 'archived') return false;
      if (statusFilter === 'low-stock' && !(p.availableStock > 0 && p.availableStock <= p.lowStockAlert)) {
        return false;
      }
      if (categoryFilter !== 'all' && p.category?.slug !== categoryFilter) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesSku = p.sku ? p.sku.toLowerCase().includes(q) : false;
        const matchesSlug = p.slug.toLowerCase().includes(q);
        return matchesName || matchesSku || matchesSlug;
      }

      return true;
    });
  }, [products, search, statusFilter, categoryFilter]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setIsEditingNew(true);
    setCurrentEditId(null);
    setFormName('');
    setFormSku('');
    setFormCategoryId(categoriesList[0]?.id || categories[0]?.id || '');
    setFormSubCategory('');
    setFormPrice(499);
    setFormOriginalPrice(799);
    setFormStockCount(20);
    setFormLowStockAlert(5);
    setFormStatus('published');
    setFormBadge('');
    setFormFeatured(false);
    setFormDescription('');
    setFormFeatures('');
    setFormImageUrl('');
    setFormImages([]);
    setNewImageUrl('');
    setFormError('');
    setEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (p: AdminProduct) => {
    setIsEditingNew(false);
    setCurrentEditId(p.id);
    setFormName(p.name || '');
    setFormSku(p.sku || '');
    setFormCategoryId(p.category?.id || categoriesList[0]?.id || categories[0]?.id || '');
    setFormSubCategory(p.subCategory || '');
    setFormPrice(p.price || 0);
    setFormOriginalPrice(p.originalPrice || 0);
    setFormStockCount(p.stockCount ?? 0);
    setFormLowStockAlert(p.lowStockAlert ?? 5);
    setFormStatus(p.status || 'published');
    setFormBadge(p.badge || '');
    setFormFeatured(Boolean(p.featured));
    setFormDescription(p.description || '');

    const featuresList = Array.isArray(p.features)
      ? p.features
      : typeof p.features === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(p.features);
            return Array.isArray(parsed) ? parsed : [p.features];
          } catch {
            return p.features ? [p.features] : [];
          }
        })()
      : [];
    setFormFeatures(featuresList.join('\n'));

    const imagesList = Array.isArray(p.images)
      ? p.images
      : typeof p.images === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(p.images);
            return Array.isArray(parsed) ? parsed : [p.images];
          } catch {
            return p.images ? [p.images] : [];
          }
        })()
      : [];
    const validImages = imagesList.filter(Boolean);
    setFormImages(validImages);
    setFormImageUrl(validImages[0] || '');
    setNewImageUrl('');

    setFormError('');
    setEditModalOpen(true);
  };

  // Handle Image Upload (Multiple photos support with direct client-side fallback)
  const handleMultipleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/avif'];
    const allowedExtRe = /\.(jpe?g|png|webp|svg|avif|jfif)$/i;
    for (const f of files) {
      if (!allowedTypes.includes(f.type) && !allowedExtRe.test(f.name)) {
        setFormError(`"${f.name}" has an unsupported format. Please upload JPG, PNG, WebP, AVIF, or SVG.`);
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        setFormError(`"${f.name}" exceeds the 10MB size limit.`);
        return;
      }
    }

    // Resize & compress large phone/camera images client-side so Vercel never hits 413 payload limits
    const compressImageIfNeeded = (file: File): Promise<File> => {
      if (file.type === 'image/svg+xml' || (file.type !== 'image/avif' && file.size <= 350 * 1024 && file.type)) {
        return Promise.resolve(file);
      }
      return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const outMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
          const outExt = outMime === 'image/webp' ? '.webp' : '.jpg';
          canvas.toBlob(
            (blob) => {
              if (!blob || blob.size >= file.size) {
                resolve(file);
                return;
              }
              const baseName = file.name.replace(/\.[^.]+$/, '') || 'product-photo';
              resolve(new File([blob], `${baseName}${outExt}`, { type: outMime }));
            },
            outMime,
            0.82
          );
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
        };
        img.src = objectUrl;
      });
    };

    setIsUploading(true);
    setFormError('');

    try {
      const uploadPromises = files.map(async (rawFile) => {
        const file = await compressImageIfNeeded(rawFile);
        // Attempt API upload first
        try {
          const formData = new FormData();
          formData.append('file', file);

          const res = await fetch('/api/admin/upload', {
            method: 'POST',
            body: formData,
          });

          if (res.ok) {
            const data = await res.json();
            if (data.url) return data.url as string;
          }
        } catch {
          // If server upload encounters network/cloud storage lock, fallback to FileReader
        }

        // Direct client-side FileReader fallback
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error(`Could not read image file "${file.name}"`));
          reader.readAsDataURL(file);
        });
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      setFormImages((prev) => {
        const next = [...prev, ...uploadedUrls];
        if (!formImageUrl && next.length > 0) {
          setFormImageUrl(next[0]);
        }
        return next;
      });
      showToast(
        'success',
        `${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'photo' : 'photos'} added successfully!`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setFormError(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddImageUrl = () => {
    let trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith('http://') &&
      !trimmed.startsWith('https://') &&
      !trimmed.startsWith('/') &&
      !trimmed.startsWith('data:')
    ) {
      trimmed = '/' + trimmed;
    }
    setFormImages((prev) => {
      const next = [...prev, trimmed];
      if (!formImageUrl) setFormImageUrl(trimmed);
      return next;
    });
    setNewImageUrl('');
    setFormError('');
    showToast('success', 'Image URL added to gallery!');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setFormImages((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      if (formImageUrl === prev[indexToRemove]) {
        setFormImageUrl(updated[0] || '');
      }
      return updated;
    });
  };

  const handleMakeMainImage = (index: number) => {
    setFormImages((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const target = prev[index];
      const rest = prev.filter((_, idx) => idx !== index);
      const reordered = [target, ...rest];
      setFormImageUrl(target);
      return reordered;
    });
  };

  // Save (Create or Update) Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim()) {
      setFormError('Product title is required.');
      return;
    }

    const resolvedCategoryId = formCategoryId || categoriesList[0]?.id || categories[0]?.id || '';
    if (!resolvedCategoryId) {
      setFormError('Please create or select a category first.');
      return;
    }

    if (!Number.isFinite(formPrice) || formPrice <= 0) {
      setFormError('Price must be greater than zero.');
      return;
    }

    const featuresList = formFeatures
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const finalImages = formImages.filter(Boolean);
    if (finalImages.length === 0 && formImageUrl.trim()) {
      finalImages.push(formImageUrl.trim());
    }
    if (finalImages.length === 0) {
      finalImages.push('/images/brother-ink-products.jpg');
    }

    setIsSaving(true);

    try {
      const payload = {
        name: formName.trim(),
        sku: formSku.trim() || null,
        categoryId: resolvedCategoryId,
        subCategory: formSubCategory.trim() || null,
        price: Number(formPrice),
        originalPrice: Number(formOriginalPrice) || Number(formPrice),
        stockCount: Number.isFinite(formStockCount) ? formStockCount : 0,
        lowStockAlert: Number.isFinite(formLowStockAlert) ? formLowStockAlert : 5,
        status: formStatus,
        badge: formBadge.trim() || null,
        featured: formFeatured,
        description: formDescription.trim(),
        features: featuresList,
        images: finalImages,
      };

      const url = isEditingNew
        ? '/api/admin/products'
        : `/api/admin/products/${currentEditId}`;
      const method = isEditingNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data: { error?: string; product?: { name?: string } } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        // Non-JSON response (e.g. 413 Payload Too Large)
      }

      if (!res.ok) {
        if (res.status === 413) {
          throw new Error('Uploaded photos are too large. Please use fewer photos or external image URLs.');
        }
        throw new Error(data.error || `Failed to save product (HTTP ${res.status})`);
      }

      showToast(
        'success',
        isEditingNew
          ? `Product "${data.product?.name || payload.name}" created successfully!`
          : `Product "${data.product?.name || payload.name}" updated successfully!`
      );

      setEditModalOpen(false);
      await refreshProducts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Operation failed';
      setFormError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Quick Status change (publish / unpublish / archive)
  const handleQuickStatusChange = async (productId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update status');
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, status: newStatus, isActive: newStatus === 'published' }
            : p
        )
      );

      showToast('success', `Product status set to "${newStatus}".`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update';
      showToast('error', msg);
    }
  };

  // Confirm delete product
  const handleConfirmDelete = async () => {
    if (!deleteDialogProduct) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/products/${deleteDialogProduct.id}`, {
        method: 'DELETE',
      });

      const rawText = await res.text();
      let data: { error?: string; archived?: boolean; action?: string; message?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        // Non-JSON response fallback
      }

      if (!res.ok) {
        throw new Error(data.error || `Failed to delete product (HTTP ${res.status})`);
      }

      if (data.archived || data.action === 'archived') {
        showToast('success', data.message || `Product had active orders. It was safely archived.`);
      } else {
        showToast('success', `Product deleted successfully from catalog.`);
      }

      setDeleteDialogProduct(null);
      refreshProducts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete failed';
      showToast('error', msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 text-slate-900">
      {/* Toast popup */}
      {toast && (
        <div
          className={`fixed bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold animate-slide-up ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header & Admin Role Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
          <div>
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <BrandLogo size="md" />
              <span className="px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-800 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-neutral-200">
                <ShieldCheck className="w-3 h-3" /> Admin Console
              </span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Authorised Session: <strong className="text-neutral-800">{adminUser.email}</strong> • Direct DB Persistence
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <Link
              href="/"
              className="text-xs font-semibold px-3 py-2 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 inline-flex items-center gap-1.5 transition-colors"
            >
              <span>View Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            {activeTab === 'products' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCategoryError('');
                    setCategoryModalOpen(true);
                  }}
                  className="font-bold flex items-center gap-1.5 shadow-sm text-xs border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-neutral-600" />
                  <span>+ New Category</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleOpenCreate}
                  className="font-bold flex items-center gap-1.5 shadow-sm text-xs bg-black text-white hover:bg-neutral-800"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </Button>
              </>
            )}
            {activeTab === 'team' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setNewAdminError('');
                  setCreateAdminModalOpen(true);
                }}
                className="font-bold flex items-center gap-1.5 shadow-sm text-xs bg-black text-white hover:bg-neutral-800"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Admin / Reseller</span>
              </Button>
            )}
          </div>
        </div>

        {/* Primary Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-neutral-200 pb-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'products'
                ? 'bg-black text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products Catalogue ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'bg-black text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders Management ({orderMetrics.totalOrders})</span>
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'shipping'
                ? 'bg-black text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Shipping &amp; Shiprocket</span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'team'
                ? 'bg-black text-white'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Team & Resellers ({adminUsers.length > 0 ? adminUsers.length : '1+'})</span>
          </button>
        </div>

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 1: PRODUCTS CATALOGUE */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Metric Overview Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Products</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{totalProducts}</div>
                <div className="text-[10px] text-emerald-600 font-semibold mt-1">
                  {publishedCount} Published Live
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Stock Alerts</div>
                <div className="text-2xl font-black text-amber-600 mt-1">{lowStockCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Low threshold triggers
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Out of Stock</div>
                <div className="text-2xl font-black text-red-600 mt-1">{outOfStockCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Requires restock
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bundle Packs</div>
                <div className="text-2xl font-black text-blue-600 mt-1">{bundleCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Virtual dynamic inventory
                </div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by product name, SKU, or slug..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="flex items-center gap-2">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 border border-slate-200 text-slate-700 outline-none"
                  >
                    <option value="all">All Categories</option>
                    {categoriesList.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('all');
                      setCategoryFilter('all');
                    }}
                    title="Reset filters"
                    className="p-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs pt-1">
                <span className="text-[11px] font-bold text-slate-400 mr-1">Status:</span>
                {[
                  { key: 'all', label: 'All Products' },
                  { key: 'published', label: 'Published' },
                  { key: 'draft', label: 'Drafts' },
                  { key: 'archived', label: 'Archived' },
                  { key: 'low-stock', label: '⚠️ Low Stock' },
                ].map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setStatusFilter(s.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      statusFilter === s.key
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Product Details</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Authoritative Price</th>
                      <th className="py-3 px-4">Stock Availability</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No products found matching your current filters.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const isLow = p.availableStock > 0 && p.availableStock <= p.lowStockAlert;
                        const isOut = p.availableStock <= 0;

                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                                  <img
                                    src={(Array.isArray(p.images) && p.images[0]) || '/images/brother-ink-products.jpg'}
                                    alt={p.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 max-w-xs">
                                  <div className="font-bold text-slate-900 truncate">
                                    {p.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                    {p.sku ? (
                                      <span className="font-mono bg-slate-100 px-1 rounded">
                                        SKU: {p.sku}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">No SKU</span>
                                    )}
                                    {p.isBundle && (
                                      <span className="bg-neutral-100 text-neutral-800 font-bold px-1 rounded border border-neutral-200">
                                        Bundle
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-600">
                              <div className="font-semibold">{p.category?.name || 'Uncategorized'}</div>
                              {p.subCategory && (
                                <div className="text-[10px] text-slate-400">{p.subCategory}</div>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-bold font-mono text-slate-900">
                                {formatPrice(p.price)}
                              </div>
                              {p.originalPrice > p.price && (
                                <div className="text-[10px] text-slate-400 line-through font-mono">
                                  MRP {formatPrice(p.originalPrice)}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`font-bold font-mono text-xs ${
                                    isOut
                                      ? 'text-red-600'
                                      : isLow
                                      ? 'text-amber-600'
                                      : 'text-emerald-600'
                                  }`}
                                >
                                  {p.availableStock}
                                </span>
                                <span className="text-[10px] text-slate-400">units</span>
                              </div>
                              {p.isBundle ? (
                                <div className="text-[9px] text-blue-600 font-semibold">
                                  Dynamic Bundle
                                </div>
                              ) : (
                                <div className="text-[9px] text-slate-400">
                                  Reserved: {p.reserved}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                  p.status === 'published'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : p.status === 'draft'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  href={`/product/${p.slug}`}
                                  target="_blank"
                                  title="View on Storefront"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>

                                <button
                                  onClick={() => handleOpenEdit(p)}
                                  title="Edit Product"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                {p.status === 'published' ? (
                                  <button
                                    onClick={() => handleQuickStatusChange(p.id, 'draft')}
                                    title="Unpublish (Set to Draft)"
                                    className="px-2 py-1 text-[10px] font-bold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                                  >
                                    Unpublish
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleQuickStatusChange(p.id, 'published')}
                                    title="Publish Live"
                                    className="px-2 py-1 text-[10px] font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                  >
                                    Publish
                                  </button>
                                )}

                                <button
                                  onClick={() => setDeleteDialogProduct(p)}
                                  title="Delete or Archive Product"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 2: ORDERS MANAGEMENT */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Orders Metric Overview Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Orders</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {orderMetrics.totalOrders}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Lifetime customer orders</div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-500">Pending Orders</div>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {orderMetrics.pendingOrders}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Awaiting dispatch</div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-500">Confirmed</div>
                <div className="text-2xl font-black text-blue-600 mt-1">
                  {orderMetrics.confirmedOrders}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Ready for packing</div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">Delivered</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {orderMetrics.deliveredOrders}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Completed orders</div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs col-span-2 sm:col-span-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                  Total Revenue
                </div>
                <div className="text-2xl font-black text-neutral-900 font-mono mt-1">
                  {formatPrice(orderMetrics.totalRevenue)}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">Non-cancelled gross</div>
              </div>
            </div>

            {/* Orders Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search by Order #, customer name, email, or mobile..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {/* Date Filter */}
                  <select
                    value={orderDateFilter}
                    onChange={(e) => setOrderDateFilter(e.target.value)}
                    className="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 border border-slate-200 text-slate-700 outline-none"
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="7days">Last 7 Days</option>
                    <option value="30days">Last 30 Days</option>
                  </select>

                  <button
                    onClick={() => {
                      setOrderSearch('');
                      setOrderStatusFilter('all');
                      setOrderDateFilter('all');
                      fetchOrders();
                    }}
                    title="Refresh orders"
                    className="p-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${ordersLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Order Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs pt-1">
                <span className="text-[11px] font-bold text-slate-400 mr-1">Status:</span>
                {[
                  { key: 'all', label: 'All Orders' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'confirmed', label: 'Confirmed' },
                  { key: 'packed', label: 'Packed' },
                  { key: 'shipped', label: 'Shipped' },
                  { key: 'delivered', label: 'Delivered' },
                  { key: 'cancelled', label: 'Cancelled' },
                ].map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setOrderStatusFilter(s.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors capitalize ${
                      orderStatusFilter === s.key
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Order Number &amp; Date</th>
                      <th className="py-3 px-4">Customer &amp; Delivery</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Total Amount</th>
                      <th className="py-3 px-4">Order Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {ordersLoading ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
                          Loading orders from database…
                        </td>
                      </tr>
                    ) : orders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No orders found matching your search or filters.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => {
                        return (
                          <tr
                            key={order.id}
                            className="hover:bg-slate-50/50 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <div className="font-black text-slate-900 font-mono text-xs">
                                #{order.orderNumber}
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" />
                                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">
                                {order.customerName}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate max-w-xs">
                                {order.shippingAddress ? (
                                  <span>
                                    {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                                    {order.shippingAddress.pincode}
                                  </span>
                                ) : (
                                  <span>{order.customerEmail}</span>
                                )}
                              </div>
                              <div className="text-[10px] font-mono text-slate-400">
                                📞 +91 {order.customerPhone}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-slate-600">
                              <span className="font-bold">{order.items.length}</span>{' '}
                              <span className="text-slate-400">
                                {order.items.length === 1 ? 'item' : 'items'}
                              </span>
                              <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                                {order.items.map((i) => i.productName).join(', ')}
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-bold font-mono text-slate-900">
                                {formatPrice(order.grandTotal)}
                              </div>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                    PAYMENT_STATUS_COLORS[order.paymentStatus] ?? 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {order.paymentStatus}
                                </span>
                                <span className="text-[10px] text-slate-500 font-medium">
                                  {order.notes?.paymentMethod?.startsWith('RAZORPAY')
                                    ? 'Razorpay Secure'
                                    : 'COD'}
                                </span>
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              {/* Quick status dropdown with security guard */}
                              {(() => {
                                const isUnverifiedOnline =
                                  order.notes?.paymentMethod?.startsWith('RAZORPAY') &&
                                  !order.notes?.razorpayPaymentId &&
                                  order.paymentStatus !== 'paid';

                                return (
                                  <select
                                    value={order.status}
                                    disabled={isUpdatingOrderStatus === order.id}
                                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                    className={`text-[10px] font-bold px-2.5 py-1 rounded-xl uppercase tracking-wider border-none outline-none cursor-pointer ${
                                      ORDER_STATUS_COLORS[order.status] ?? ORDER_STATUS_COLORS.pending
                                    }`}
                                  >
                                    <option value="pending">Pending</option>
                                    <option
                                      value="confirmed"
                                      disabled={isUnverifiedOnline}
                                      title={isUnverifiedOnline ? 'Cannot confirm unverified online order' : undefined}
                                    >
                                      Confirmed {isUnverifiedOnline ? '(Locked)' : ''}
                                    </option>
                                    <option value="packed" disabled={isUnverifiedOnline}>
                                      Packed {isUnverifiedOnline ? '(Locked)' : ''}
                                    </option>
                                    <option value="shipped" disabled={isUnverifiedOnline}>
                                      Shipped {isUnverifiedOnline ? '(Locked)' : ''}
                                    </option>
                                    <option value="delivered" disabled={isUnverifiedOnline}>
                                      Delivered {isUnverifiedOnline ? '(Locked)' : ''}
                                    </option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                );
                              })()}
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => setSelectedOrderModal(order)}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 2B: SHIPPING & SHIPROCKET MANAGEMENT */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'shipping' && (
          <AdminShippingSection onShowToast={showToast} onRefreshOrders={fetchOrders} />
        )}

        {/* ═════════════════════════════════════════════════════════════════════ */}
        {/* TAB 3: TEAM & RESELLERS MANAGEMENT */}
        {/* ═════════════════════════════════════════════════════════════════════ */}
        {activeTab === 'team' && (
          <div className="space-y-6">
            {/* Metric Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Administrators</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{adminUsers.length}</div>
                <div className="text-[10px] text-emerald-600 font-semibold mt-1">
                  Full CRUD & Catalog Access
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Multi-Reseller Permissions</div>
                <div className="text-2xl font-black text-blue-600 mt-1">Active</div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Product CRUD, Stock, Orders
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Profile</div>
                <div className="text-sm font-black text-slate-900 mt-2 truncate font-mono">{adminUser.email}</div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Signed in as Administrator
                </div>
              </div>
            </div>

            {/* Info Notice */}
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-blue-900">
              <div className="space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-blue-800">
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Reseller Multi-Account Permissions</span>
                </div>
                <p className="text-blue-700 text-[11px] leading-relaxed">
                  Every reseller profile listed below can log in at <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[10px]">/admin</code> or <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[10px]">/admin/login</code> to create products, manage stock levels, update categories, and handle customer order dispatches.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setNewAdminError('');
                  setCreateAdminModalOpen(true);
                }}
                className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Reseller Admin</span>
              </Button>
            </div>

            {/* Team Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Authorized Team Members</h3>
                  <p className="text-[11px] text-slate-400">All registered resellers and administrators with console credentials</p>
                </div>
                <button
                  onClick={fetchAdminUsers}
                  disabled={adminUsersLoading}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 text-xs flex items-center gap-1 transition-colors"
                  title="Refresh team list"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${adminUsersLoading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline text-[11px]">Refresh</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                      <th className="py-3 px-4">Administrator / Reseller</th>
                      <th className="py-3 px-4">Contact Phone</th>
                      <th className="py-3 px-4">Role Privileges</th>
                      <th className="py-3 px-4">Account Created</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {adminUsersLoading && adminUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-slate-300" />
                          <p className="text-xs">Loading administrators & resellers...</p>
                        </td>
                      </tr>
                    ) : adminUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-bold text-slate-700">No reseller profiles added yet</p>
                          <p className="text-xs text-slate-400 mt-1">Click &ldquo;Add Admin / Reseller&rdquo; above to onboard your first partner.</p>
                        </td>
                      </tr>
                    ) : (
                      adminUsers.map((user) => {
                        const initials = (user.firstName?.[0] || user.email[0] || 'A').toUpperCase();
                        return (
                          <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0 text-xs">
                                  {initials}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                    <span>{user.fullName || 'Admin User'}</span>
                                    {user.isCurrentAdmin && (
                                      <span className="text-[9px] font-bold bg-neutral-900 text-white px-1.5 py-0.2 rounded">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                                    <Mail className="w-3 h-3 text-slate-400" />
                                    <span>{user.email}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                              {user.phone ? (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  <span>+91 {user.phone}</span>
                                </span>
                              ) : (
                                <span className="text-slate-300 italic">Not set</span>
                              )}
                            </td>

                            <td className="py-3 px-4">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase tracking-wide">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                <span>{user.isCurrentAdmin ? 'Super Admin' : 'Reseller Admin'}</span>
                              </span>
                            </td>

                            <td className="py-3 px-4 text-slate-500 text-[11px]">
                              {new Date(user.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>

                            <td className="py-3 px-4 text-right">
                              {user.isCurrentAdmin ? (
                                <span className="text-[10px] text-slate-400 italic px-2 py-1">
                                  Current Session
                                </span>
                              ) : (
                                <button
                                  onClick={() => setDeleteAdminTarget(user)}
                                  className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                                  title="Revoke admin privileges"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Revoke</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ORDER INSPECTION MODAL */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {selectedOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-lg text-slate-900 font-mono">
                    #{selectedOrderModal.orderNumber}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      ORDER_STATUS_COLORS[selectedOrderModal.status] ?? ORDER_STATUS_COLORS.pending
                    }`}
                  >
                    {selectedOrderModal.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Placed on {new Date(selectedOrderModal.createdAt).toLocaleString('en-IN')}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrderModal(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl">
              <div className="space-y-1">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" /> Customer Information:
                </span>
                <p className="font-semibold text-slate-900">
                  {selectedOrderModal.customerName}
                </p>
                <p className="text-slate-500">{selectedOrderModal.customerEmail}</p>
                <p className="font-mono text-slate-500">📞 +91 {selectedOrderModal.customerPhone}</p>
              </div>

              <div className="space-y-1 sm:border-l sm:border-slate-200 sm:pl-4">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> Shipping Destination:
                </span>
                {selectedOrderModal.shippingAddress ? (
                  <div className="text-slate-600 leading-relaxed text-[11px]">
                    <p>{selectedOrderModal.shippingAddress.addressLine1}</p>
                    {selectedOrderModal.shippingAddress.addressLine2 && (
                      <p>{selectedOrderModal.shippingAddress.addressLine2}</p>
                    )}
                    <p>
                      {selectedOrderModal.shippingAddress.city},{' '}
                      {selectedOrderModal.shippingAddress.state} -{' '}
                      <strong>{selectedOrderModal.shippingAddress.pincode}</strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-400">Standard shipping</p>
                )}
              </div>
            </div>

            {/* Ordered Items Table */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Order Items ({selectedOrderModal.items.length})
              </span>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden p-3 bg-white">
                {selectedOrderModal.items.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{item.productName}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {item.sku && <span>SKU: {item.sku} • </span>}
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold font-mono text-slate-900">
                        {formatPrice(item.itemTotal)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {formatPrice(item.price)} each
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="space-y-1.5 text-xs text-slate-500 max-w-xs ml-auto border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono">{formatPrice(selectedOrderModal.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span className="font-mono">
                  {selectedOrderModal.shipping === 0 ? 'FREE' : formatPrice(selectedOrderModal.shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (18% Included):</span>
                <span className="font-mono">{formatPrice(selectedOrderModal.tax)}</span>
              </div>
              <div className="flex justify-between font-black text-slate-900 pt-1 border-t border-slate-200 text-sm">
                <span>Grand Total:</span>
                <span className="font-mono text-neutral-900">
                  {formatPrice(selectedOrderModal.grandTotal)}
                </span>
              </div>
            </div>

            {/* Payment Gateway & Verification Card */}
            {(() => {
              const notes = selectedOrderModal.notes || {};
              const isOnline =
                notes.paymentMethod?.startsWith('RAZORPAY') ||
                notes.gateway === 'razorpay' ||
                Boolean(notes.razorpayOrderId);
              const isVerified = Boolean(notes.razorpayPaymentId);
              const isCod = !isOnline;

              return (
                <div className="space-y-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-neutral-700" />
                      Payment & Gateway Verification
                    </span>
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        PAYMENT_STATUS_COLORS[selectedOrderModal.paymentStatus] ?? 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Payment: {selectedOrderModal.paymentStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400">Payment Gateway / Method</span>
                      <p className="font-bold text-slate-800 mt-0.5">
                        {isOnline ? (
                          <span className="inline-flex items-center gap-1.5">
                            Razorpay {notes.paymentMethodType ? `(${notes.paymentMethodType.toUpperCase()})` : 'Online'}
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-medium bg-emerald-100 text-emerald-800">
                              Live Production
                            </span>
                          </span>
                        ) : (
                          'Cash on Delivery (COD)'
                        )}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400">Gateway Transaction ID (Payment ID)</span>
                      <p className="font-mono text-xs mt-0.5">
                        {notes.razorpayPaymentId ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {notes.razorpayPaymentId}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">
                            {isOnline ? 'Unverified / Not captured' : 'N/A (Cash on Delivery)'}
                          </span>
                        )}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400">Razorpay Order ID</span>
                      <p className="font-mono text-xs text-slate-700 mt-0.5">
                        {notes.razorpayOrderId || 'N/A'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400">Payment Verified At</span>
                      <p className="text-xs text-slate-700 mt-0.5">
                        {notes.paymentDate
                          ? new Date(notes.paymentDate).toLocaleString('en-IN')
                          : isOnline
                          ? 'Awaiting gateway capture'
                          : 'Due upon delivery'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400">Refund Status</span>
                      <p className="text-xs font-semibold text-slate-700 capitalize mt-0.5">
                        {notes.refundStatus || 'None'}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400">Authorized Order Amount</span>
                      <p className="text-xs font-bold font-mono text-neutral-900 mt-0.5">
                        {formatPrice(selectedOrderModal.grandTotal)}
                      </p>
                    </div>
                  </div>

                  {/* Security tamper protection notice */}
                  {isOnline && !isVerified && (
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                      <span>
                        <strong>Security Guard:</strong> Manual payment override to &quot;Paid&quot; is strictly disabled for Razorpay transactions. Verification requires authentic HMAC-SHA256 signature confirmation from the gateway or webhook.
                      </span>
                    </div>
                  )}

                  {/* COD Payment Toggle for Admins */}
                  {isCod && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 border border-slate-200 mt-2">
                      <span className="text-[11px] font-bold text-slate-700">
                        Update Cash on Delivery Collection:
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedOrderModal.paymentStatus}
                          disabled={isUpdatingOrderStatus === selectedOrderModal.id}
                          onChange={(e) =>
                            handleUpdateOrderStatus(selectedOrderModal.id, {
                              paymentStatus: e.target.value,
                            })
                          }
                          className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-800"
                        >
                          <option value="pending">Pending Collection</option>
                          <option value="paid">Cash Collected (Paid)</option>
                          <option value="failed">Collection Failed</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Shiprocket Fulfillment Summary inside Order Modal */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-blue-600" />
                  Shiprocket Logistics Status
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrderModal(null);
                    setActiveTab('shipping');
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Open in Shipping Tab →
                </button>
              </div>
              {selectedOrderModal.shipment ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-400 block">Sync Status</span>
                    <strong className="text-slate-800">{selectedOrderModal.shipment.syncStatus}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">SR Order / Shipment</span>
                    <strong className="font-mono text-slate-800">
                      {selectedOrderModal.shipment.shiprocketOrderId || 'Pending'} /{' '}
                      {selectedOrderModal.shipment.shipmentId || '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Courier &amp; AWB</span>
                    <strong className="font-mono text-slate-800">
                      {selectedOrderModal.shipment.awbCode
                        ? `${selectedOrderModal.shipment.courierName || ''} (${selectedOrderModal.shipment.awbCode})`
                        : 'Not assigned'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Shipment Stage</span>
                    <strong className="text-slate-800">
                      {selectedOrderModal.shipment.shipmentStatus}
                    </strong>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Not yet synced to Shiprocket. Open the Shipping &amp; Shiprocket tab to create shipment, assign AWB, and download labels.
                </p>
              )}
            </div>

            {/* Status Change Control in Modal */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              {(() => {
                const notes = selectedOrderModal.notes || {};
                const isUnverifiedOnline =
                  (notes.paymentMethod?.startsWith('RAZORPAY') || notes.gateway === 'razorpay') &&
                  !notes.razorpayPaymentId &&
                  selectedOrderModal.paymentStatus !== 'paid';

                return (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      Change Status:
                    </span>
                    <select
                      value={selectedOrderModal.status}
                      disabled={isUpdatingOrderStatus === selectedOrderModal.id}
                      onChange={(e) =>
                        handleUpdateOrderStatus(selectedOrderModal.id, e.target.value)
                      }
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 outline-none cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option
                        value="confirmed"
                        disabled={isUnverifiedOnline}
                        title={isUnverifiedOnline ? 'Cannot confirm unpaid online order' : undefined}
                      >
                        Confirmed {isUnverifiedOnline ? '(Requires Payment)' : ''}
                      </option>
                      <option value="packed" disabled={isUnverifiedOnline}>
                        Packed {isUnverifiedOnline ? '(Requires Payment)' : ''}
                      </option>
                      <option value="shipped" disabled={isUnverifiedOnline}>
                        Shipped {isUnverifiedOnline ? '(Requires Payment)' : ''}
                      </option>
                      <option value="delivered" disabled={isUnverifiedOnline}>
                        Delivered {isUnverifiedOnline ? '(Requires Payment)' : ''}
                      </option>
                      <option value="cancelled">Cancelled (Restores Stock)</option>
                    </select>
                  </div>
                );
              })()}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrderModal(null)}
                className="text-xs font-bold"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* PRODUCT CREATE / EDIT MODAL */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-8 border border-slate-200 shadow-2xl space-y-5 my-2 sm:my-8 max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isEditingNew ? 'Create New Catalog Product' : 'Edit Product Details'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Direct database persistence • Reflects immediately on storefront
                </p>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Minimalist Watch or Leather Wallet"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="e.g. VED-SKU-1001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Category *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryError('');
                        setCategoryModalOpen(true);
                      }}
                      className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                      <FolderPlus className="w-3 h-3" />
                      <span>+ New Category</span>
                    </button>
                  </div>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none"
                  >
                    {categoriesList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    MRP / Original (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Inventory Stock Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formStockCount}
                    onChange={(e) => setFormStockCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Catalog Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none"
                  >
                    <option value="published">Published (Live Storefront)</option>
                    <option value="draft">Draft (Hidden)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Promotional Badge
                  </label>
                  <input
                    type="text"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    placeholder="e.g. Trending, Sale, Best Seller"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Product Photos (Multiple photos manager) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-700">
                    Product Photos ({formImages.length})
                  </label>
                  <span className="text-[11px] text-slate-500 font-medium">
                    First photo is used as main catalog cover
                  </span>
                </div>

                {/* Upload or Add URL controls */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                      placeholder="Paste image URL (https://... or /images/...)"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none font-mono text-[11px]"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddImageUrl}
                      disabled={!newImageUrl.trim()}
                      className="h-9 px-3 text-xs font-bold"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add URL
                    </Button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml,image/avif,.jfif"
                    multiple
                    onChange={handleMultipleFileUpload}
                    className="hidden"
                    disabled={isUploading}
                  />

                  <Button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
                  >
                    {isUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{isUploading ? 'Uploading...' : 'Upload Photos (Multiple)'}</span>
                  </Button>
                </div>

                {/* Gallery Grid */}
                {formImages.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    {formImages.map((imgUrl, index) => (
                      <div
                        key={`${imgUrl}-${index}`}
                        className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white aspect-square flex items-center justify-center shadow-xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt={`Product photo ${index + 1}`}
                          className="w-full h-full object-contain p-1"
                        />

                        {/* Main Cover Badge */}
                        {index === 0 ? (
                          <span className="absolute top-1 left-1 bg-blue-600 text-white text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow-xs">
                            Cover / Main
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMakeMainImage(index)}
                            title="Set as main cover photo"
                            className="absolute top-1 left-1 bg-slate-800/80 hover:bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Make Main
                          </button>
                        )}

                        {/* Remove Image Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          title="Remove image"
                          className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded-full opacity-80 hover:opacity-100 hover:scale-110 transition-all shadow-xs"
                        >
                          <X className="w-3 h-3" />
                        </button>

                        {/* Order indicator */}
                        <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] font-semibold px-1.5 rounded">
                          #{index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500 bg-slate-50/50">
                    No photos added yet. Upload files from your computer or paste an image URL.
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Detailed product overview..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="gold"
                  disabled={isSaving}
                  className="font-bold flex items-center gap-1.5"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isEditingNew ? 'Create Product' : 'Save Changes'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* CONFIRM DELETE DIALOG */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {deleteDialogProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Confirm Product Deletion
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>{deleteDialogProduct.name}</strong>?
              {deleteDialogProduct.sku && (
                <span className="block mt-1 font-mono text-slate-400">
                  SKU: {deleteDialogProduct.sku}
                </span>
              )}
            </p>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 text-left">
              ⚠️ This permanently deletes the product from your live catalog and admin table. Any historical order/invoice line-item snapshots remain preserved.
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setDeleteDialogProduct(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={isDeleting}
                className="flex-1 text-xs font-bold flex items-center justify-center gap-1.5 bg-red-600 text-white hover:bg-red-700"
                onClick={handleConfirmDelete}
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Delete</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* CREATE ADMIN / RESELLER MODAL */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {createAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Reseller / Administrator</h3>
                  <p className="text-[11px] text-slate-400">Grant full catalog CRUD and store management privileges</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateAdminModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {newAdminError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{newAdminError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul"
                    value={newAdminFirstName}
                    onChange={(e) => setNewAdminFirstName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sharma"
                    value={newAdminLastName}
                    onChange={(e) => setNewAdminLastName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address (Login ID)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="reseller@ved-hub.in"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-black font-mono"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">This email will be used to log in at /admin</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={newAdminPhone}
                    onChange={(e) => setNewAdminPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-black font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-black"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Provide a strong password for this reseller account</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                ℹ️ <strong>Permissions:</strong> This profile will receive immediate access to sign in at <code className="bg-white px-1 py-0.5 rounded border border-slate-200 font-mono text-[10px]">/admin</code> to add products, adjust stock, manage orders, and run CRUD actions.
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={() => setCreateAdminModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isCreatingAdmin}
                  className="flex-1 text-xs font-bold flex items-center justify-center gap-1.5 bg-black text-white hover:bg-neutral-800"
                >
                  {isCreatingAdmin && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Reseller Account</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* CONFIRM REVOKE / REMOVE ADMIN MODAL */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {deleteAdminTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Revoke Administrator Access
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove administrator privileges for{' '}
              <strong>{deleteAdminTarget.fullName || deleteAdminTarget.email}</strong>?
              <span className="block mt-1 font-mono text-slate-400">
                {deleteAdminTarget.email}
              </span>
            </p>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 text-left">
              ⚠️ If this user account has existing orders or transactions, their role will be safely converted to a Customer account to preserve audit records.
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 text-xs"
                onClick={() => setDeleteAdminTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={isDeletingAdmin}
                className="flex-1 text-xs font-bold flex items-center justify-center gap-1.5 bg-red-600 text-white hover:bg-red-700"
                onClick={handleConfirmDeleteAdmin}
              >
                {isDeletingAdmin && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Revoke</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* CREATE NEW CATEGORY MODAL */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add New Category</h3>
                  <p className="text-[11px] text-slate-500">Create a department or catalog collection</p>
                </div>
              </div>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {categoryError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{categoryError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Laser Toners, Paper Reams, Stationery"
                  value={newCatName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewCatName(val);
                    if (!newCatSlug || newCatSlug === newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-')) {
                      setNewCatSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40"
                  autoFocus
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Category URL Slug
                </label>
                <input
                  type="text"
                  placeholder="e.g. laser-toners"
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono outline-none focus:ring-2 focus:ring-blue-500/40"
                />
                <p className="text-[10px] text-slate-400 mt-1">Live URL will be: /category/{newCatSlug || 'your-slug'}</p>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label className="block font-bold text-slate-700 mb-1">Icon</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-center text-lg outline-none"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block font-bold text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="Short description for banner"
                    value={newCatDescription}
                    onChange={(e) => setNewCatDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 text-xs"
                  onClick={() => setCategoryModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isCreatingCategory}
                  className="flex-1 text-xs font-bold flex items-center justify-center gap-1.5 bg-black text-white hover:bg-neutral-800"
                >
                  {isCreatingCategory && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Category</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
