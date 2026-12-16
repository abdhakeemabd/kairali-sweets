"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Shield,
  ShoppingBag,
  Tag,
  Trash2,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/context/store-context";
import {
  adminLogin,
  createAdminCategory,
  createAdminCoupon,
  createAdminProduct,
  createAdminVideoReview,
  deleteAdminCoupon,
  deleteAdminProduct,
  deleteAdminVideoReview,
  getAdminCategories,
  getAdminCoupons,
  getAdminInquiries,
  getAdminOrders,
  getAdminProducts,
  getAdminStats,
  getAdminVideoReviews,
  updateAdminInquiry,
  updateAdminOrder,
  updateAdminProduct,
  updateAdminVideoReview,
  uploadAdminVideo,
} from "@/lib/api";
import type {
  AdminStats,
  Category,
  CorporateInquiry,
  Coupon,
  CustomerVideoReview,
  Order,
  Product,
} from "@/lib/types";
import { formatINR } from "@/lib/utils";

const IMAGE_PRESETS = [
  "/images/kairali/products/24-variety-premium-kozhikoden-halwa-box.jpg",
  "/images/kairali/products/12-premium-varieties-of-authentic-kozhikoden-halwa.jpg",
  "/images/kairali/products/6-varieties-of-delicious-calicut-halwa.jpg",
  "/images/kairali/products/omani-black-halwa.png",
  "/images/kairali/products/kunafa-halwa.jpeg",
  "/images/kairali/products/pistachio-kunafa-2.jpg",
  "/images/kairali/products/raffaello-halwa.jpg",
  "/images/kairali/products/tender-coconut-halwa.jpg",
];

export default function AdminPanelPage() {
  const { user, token, setAuthSession, showToast } = useStore();

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<CorporateInquiry[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [videoReviews, setVideoReviews] = useState<CustomerVideoReview[]>([]);

  const [videoForm, setVideoForm] = useState({
    title: "",
    customer_name: "",
    city: "",
    quote: "",
    thumbnail_url: IMAGE_PRESETS[0],
    video_url: "",
    instagram_url: "https://www.instagram.com/kairalisweets/",
    product: "" as string | number,
    rating: 5,
  });

  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    title: "",
    subtitle: "",
    category: 1,
    price: "",
    compare_at_price: "",
    weight_label: "",
    badge: "",
    image_url: IMAGE_PRESETS[0],
    stock: 0,
    description: "",
    ingredients: "",
    is_bestseller: false,
    is_trending: true,
    is_festive: false,
    is_deal: false,
  });

  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discount_type: "PERCENT" as "PERCENT" | "FLAT",
    discount_value: "",
    min_order_amount: "",
  });

  const [catForm, setCatForm] = useState({
    name: "",
    tagline: "",
    image_url: IMAGE_PRESETS[0],
  });

  const loadAll = useCallback(async () => {
    if (!token || !user?.is_staff) return;
    setLoading(true);
    try {
      const [st, prods, cats, ords, inqs, cps, vids] = await Promise.all([
        getAdminStats(token),
        getAdminProducts(token),
        getAdminCategories(token),
        getAdminOrders(token),
        getAdminInquiries(token),
        getAdminCoupons(token),
        getAdminVideoReviews(token),
      ]);
      setStats(st);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setInquiries(inqs);
      setCoupons(cps);
      setVideoReviews(vids);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [token, user?.is_staff, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await adminLogin(loginUsername, loginPassword);
      setAuthSession(res.access, res.user);
      showToast("Signed in to Kairali Admin Console");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Invalid admin credentials.");
    }
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm({
      title: "",
      subtitle: "",
      category: categories[0]?.id || 1,
      price: "499",
      compare_at_price: "649",
      weight_label: "500g",
      badge: "Fresh Batch",
      image_url: IMAGE_PRESETS[0],
      stock: 50,
      description: "",
      ingredients: "Cold-pressed Coconut Oil, Palm Jaggery, Roasted Cashews, Cardamom.",
      is_bestseller: false,
      is_trending: true,
      is_festive: false,
      is_deal: false,
    });
    setProductDialogOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      price: String(p.price),
      compare_at_price: p.compare_at_price ? String(p.compare_at_price) : "",
      weight_label: p.weight_label,
      badge: p.badge,
      image_url: p.image_url,
      stock: p.stock,
      description: p.description,
      ingredients: p.ingredients,
      is_bestseller: p.is_bestseller,
      is_trending: p.is_trending,
      is_festive: p.is_festive,
      is_deal: p.is_deal,
    });
    setProductDialogOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const payload = {
      ...productForm,
      compare_at_price: productForm.compare_at_price || null,
    };
    try {
      if (editingProduct) {
        await updateAdminProduct(token, editingProduct.id, payload);
        showToast("Product updated!");
      } else {
        await createAdminProduct(token, payload);
        showToast("New sweet added to catalog!");
      }
      setProductDialogOpen(false);
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save product.");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!token) return;
    try {
      await deleteAdminProduct(token, id);
      showToast("Product removed.");
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Cannot delete product with existing orders.");
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: string) => {
    if (!token) return;
    try {
      const updated = await updateAdminOrder(token, orderId, { status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order ${updated.order_number} marked ${status}`);
    } catch {
      showToast("Failed to update order status.");
    }
  };

  const handlePaymentStatusChange = async (orderId: number, payment_status: string) => {
    if (!token) return;
    try {
      const updated = await updateAdminOrder(token, orderId, { payment_status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Payment status updated to ${payment_status}`);
    } catch {
      showToast("Failed to update payment status.");
    }
  };

  const handleInquiryStatus = async (id: number, status: string) => {
    if (!token) return;
    try {
      const updated = await updateAdminInquiry(token, id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      showToast("Inquiry status updated");
    } catch {
      showToast("Failed to update inquiry.");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await createAdminCoupon(token, { ...couponForm, is_active: true });
      setCouponForm({
        code: "",
        description: "",
        discount_type: "PERCENT",
        discount_value: "15",
        min_order_amount: "499",
      });
      showToast("Coupon created!");
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not create coupon.");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await createAdminCategory(token, { ...catForm, is_active: true });
      setCatForm({ name: "", tagline: "", image_url: IMAGE_PRESETS[0] });
      showToast("Category created!");
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not create category.");
    }
  };

  if (!token || !user?.is_staff) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Card>
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-ivory">
              <Shield className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl text-jaggery">
              Kairali Sweets Admin Panel
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Sign in with a staff account to manage sweets, orders, coupons, and B2B inquiries.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAdminLogin} autoComplete="off" className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="adm-user">Admin Username</Label>
                <Input
                  id="adm-user"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter admin username"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="adm-pass">Password</Label>
                <Input
                  id="adm-pass"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
              {loginError && <p className="text-xs text-destructive">{loginError}</p>}
              <Button type="submit" className="w-full">
                Enter Admin Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Kairali Operations Console
          </p>
          <h1 className="font-serif text-3xl font-bold text-jaggery">
            Store & Order Management
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={loadAll} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={openNewProduct}>
            <Plus className="h-4 w-4" />
            Add Sweet SKU
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {[
            { label: "Total Revenue", value: formatINR(stats.kpis.total_revenue) },
            { label: "Total Orders", value: stats.kpis.total_orders },
            { label: "Pending Dispatch", value: stats.kpis.pending_orders },
            { label: "Catalog SKUs", value: stats.kpis.total_products },
            { label: "Low Stock (≤15)", value: stats.kpis.low_stock_products },
            { label: "New B2B Inquiries", value: stats.kpis.new_inquiries },
          ].map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="p-4">
                <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                <p className="mt-1 font-serif text-2xl font-bold text-jaggery">{kpi.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="flex-wrap h-auto gap-1 p-1.5">
          <TabsTrigger value="orders" className="gap-1.5">
            <ShoppingBag className="h-4 w-4" /> Orders ({orders.length})
          </TabsTrigger>
          <TabsTrigger value="products" className="gap-1.5">
            <Package className="h-4 w-4" /> Products ({products.length})
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="gap-1.5">
            <Briefcase className="h-4 w-4" /> Corporate Inquiries ({inquiries.length})
          </TabsTrigger>
          <TabsTrigger value="coupons" className="gap-1.5">
            <Tag className="h-4 w-4" /> Coupons & Categories
          </TabsTrigger>
          <TabsTrigger value="videos" className="gap-1.5">
            <Video className="h-4 w-4" /> Video Reviews ({videoReviews.length})
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-1.5">
            <BarChart3 className="h-4 w-4" /> Insights
          </TabsTrigger>
        </TabsList>

        {/* Orders Management */}
        <TabsContent value="orders" className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-ivory text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-ivory/60">
                    <td className="px-4 py-3 font-mono font-bold text-jaggery">
                      {ord.order_number}
                      <p className="font-sans text-[11px] font-normal text-muted-foreground">
                        {new Date(ord.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-jaggery">{ord.customer_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {ord.city}, {ord.pincode} • {ord.customer_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {ord.items.map((i) => (
                        <div key={i.id}>
                          {i.product_title} ({i.variant_label}) × {i.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3 font-bold text-jaggery">
                      {formatINR(ord.total_amount)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.payment_status}
                        onChange={(e) => handlePaymentStatusChange(ord.id, e.target.value)}
                        className="rounded-lg border border-input bg-white px-2.5 py-1 text-xs font-medium"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="FAILED">FAILED</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
                      <p className="mt-1 text-[10px] text-muted-foreground">{ord.payment_method}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={ord.status}
                        onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                        className="rounded-lg border border-input bg-white px-2.5 py-1 text-xs font-semibold text-primary"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PACKED">PACKED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Products Management */}
        <TabsContent value="products" className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-ivory text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-jaggery">{p.title}</p>
                      <p className="text-xs text-muted-foreground">{p.weight_label}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{p.category_name}</td>
                    <td className="px-4 py-3 font-bold text-jaggery">
                      {formatINR(p.price)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={p.stock <= 15 ? "destructive" : "secondary"}>
                        {p.stock} left
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {p.is_bestseller && <Badge variant="gold">Bestseller</Badge>}
                        {p.is_trending && <Badge variant="outline">Trending</Badge>}
                        {p.is_festive && <Badge variant="secondary">Festive</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditProduct(p)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => handleDeleteProduct(p.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Corporate Inquiries */}
        <TabsContent value="inquiries" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {inquiries.map((inq) => (
              <Card key={inq.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-jaggery">
                        {inq.name} {inq.company_name ? `(${inq.company_name})` : ""}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {inq.email} • {inq.phone}
                      </p>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                      className="rounded-lg border border-input bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="QUOTED">QUOTED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="gold">{inq.estimated_boxes} Boxes</Badge>
                    <Badge variant="secondary">{inq.occasion}</Badge>
                  </div>
                  {(inq.address || inq.city || inq.state || inq.pincode) && (
                    <p className="text-xs text-neutral-600">
                      {[inq.address, inq.city, inq.state, inq.pincode].filter(Boolean).join(", ")}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">{inq.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Coupons & Categories */}
        <TabsContent value="coupons" className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Promo Coupons</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <form onSubmit={handleCreateCoupon} autoComplete="off" className="grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  placeholder="Enter coupon code"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                />
                <select
                  value={couponForm.discount_type}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      discount_type: e.target.value as "PERCENT" | "FLAT",
                    })
                  }
                  className="rounded-xl border border-input bg-white px-3 text-sm"
                >
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FLAT">Flat (₹)</option>
                </select>
                <Input
                  required
                  type="number"
                  placeholder="Enter discount value"
                  value={couponForm.discount_value}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, discount_value: e.target.value })
                  }
                />
                <Input
                  required
                  type="number"
                  placeholder="Enter minimum order amount"
                  value={couponForm.min_order_amount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, min_order_amount: e.target.value })
                  }
                />
                <Input
                  className="sm:col-span-2"
                  placeholder="Enter coupon description"
                  value={couponForm.description}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, description: e.target.value })
                  }
                />
                <Button type="submit" className="sm:col-span-2">
                  Create Coupon
                </Button>
              </form>

              <div className="space-y-2">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-ivory px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-mono font-bold text-primary">{cp.code}</span>
                      <p className="text-xs text-muted-foreground">{cp.description}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={async () => {
                        await deleteAdminCoupon(token, cp.id);
                        loadAll();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <form onSubmit={handleCreateCategory} autoComplete="off" className="space-y-3">
                <Input
                  required
                  placeholder="Enter category name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                />
                <Input
                  placeholder="Enter category tagline"
                  value={catForm.tagline}
                  onChange={(e) => setCatForm({ ...catForm, tagline: e.target.value })}
                />
                <Button type="submit" className="w-full">
                  Add Category
                </Button>
              </form>

              <div className="space-y-2">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-ivory px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-jaggery">{c.name}</span>
                    <Badge variant="secondary">{c.product_count ?? 0} SKUs</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Video Reviews Tab */}
        <TabsContent value="videos" className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Add Instagram / Customer Review Video</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!token) return;
                  try {
                    await createAdminVideoReview(token, {
                      ...videoForm,
                      product: videoForm.product ? Number(videoForm.product) : null,
                      is_active: true,
                    });
                    setVideoForm({
                      title: "",
                      customer_name: "",
                      city: "",
                      quote: "",
                      thumbnail_url: IMAGE_PRESETS[0],
                      video_url: "",
                      instagram_url: "https://www.instagram.com/kairalisweets/",
                      product: "",
                      rating: 5,
                    });
                    showToast("Video review added!");
                    loadAll();
                  } catch (err) {
                    showToast(
                      err instanceof Error ? err.message : "Could not add video review."
                    );
                  }
                }}
                autoComplete="off"
                className="space-y-3"
              >
                <Input
                  required
                  placeholder="Enter video review title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    required
                    placeholder="Enter customer name"
                    value={videoForm.customer_name}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, customer_name: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Enter city name"
                    value={videoForm.city}
                    onChange={(e) => setVideoForm({ ...videoForm, city: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Upload MP4/WebM Video File (or paste URL below)</Label>
                  <Input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f || !token) return;
                      try {
                        const uploaded = await uploadAdminVideo(token, f);
                        setVideoForm((prev) => ({
                          ...prev,
                          video_url: uploaded.url,
                          thumbnail_url: uploaded.thumbnail_url || prev.thumbnail_url,
                        }));
                        showToast("Video & frame preview uploaded! Click Publish Video Review.");
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : "Upload failed.");
                      }
                    }}
                  />
                </div>
                <Input
                  required
                  placeholder="Enter video URL or upload a file above"
                  value={videoForm.video_url}
                  onChange={(e) =>
                    setVideoForm({ ...videoForm, video_url: e.target.value })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={videoForm.thumbnail_url}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, thumbnail_url: e.target.value })
                    }
                    className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
                  >
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img} value={img}>
                        {img.replace("/images/kairali/products/", "")}
                      </option>
                    ))}
                  </select>
                  <select
                    value={videoForm.product}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, product: e.target.value })
                    }
                    className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
                  >
                    <option value="">Link Product (Optional)</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <Textarea
                  placeholder="Enter customer quote"
                  value={videoForm.quote}
                  onChange={(e) => setVideoForm({ ...videoForm, quote: e.target.value })}
                />
                <Button type="submit" className="w-full">
                  Publish Video Review
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Published Customer Video Reviews</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[480px] overflow-y-auto">
              {videoReviews.map((v, idx) => (
                <div
                  key={v.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-ivory p-3.5 text-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-jaggery">
                        #{idx + 1} • {v.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {v.customer_name} • {v.city}
                      </p>
                      <p className="text-[11px] text-primary truncate max-w-xs mt-1">
                        Active video: {v.video_url}
                      </p>
                      {v.instagram_url && (
                        <p className="text-[11px] text-muted-foreground truncate max-w-xs">
                          Ref reel: {v.instagram_url}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={async () => {
                        await deleteAdminVideoReview(token, v.id);
                        loadAll();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <label className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-jaggery hover:bg-secondary cursor-pointer">
                    Replace with Your Reel MP4
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f || !token) return;
                        try {
                          const uploaded = await uploadAdminVideo(token, f);
                          await updateAdminVideoReview(token, v.id, {
                            video_url: uploaded.url,
                            ...(uploaded.thumbnail_url
                              ? { thumbnail_url: uploaded.thumbnail_url }
                              : {}),
                          });
                          showToast(`Replaced "${v.title}" with uploaded video!`);
                          loadAll();
                        } catch (err) {
                          showToast(
                            err instanceof Error ? err.message : "Could not replace video."
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="analytics">
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle>Catalog Distribution by Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.category_breakdown.map((cb) => (
                  <div key={cb.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-jaggery">{cb.name}</span>
                      <span className="text-muted-foreground">{cb.product_count} products</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${Math.min(100, cb.product_count * 25)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="pt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Live metrics synced from Django PostgreSQL/SQLite backend.
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Product Create / Edit Dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? `Edit: ${editingProduct.title}` : "Add New Sweet SKU"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} autoComplete="off" className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input
                required
                placeholder="Enter product title"
                value={productForm.title}
                onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Category *</Label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: Number(e.target.value) })
                  }
                  className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Weight Label *</Label>
                <Input
                  required
                  placeholder="Enter pack weight"
                  value={productForm.weight_label}
                  onChange={(e) =>
                    setProductForm({ ...productForm, weight_label: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Selling Price (₹) *</Label>
                <Input
                  required
                  type="number"
                  placeholder="Enter selling price"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>MRP (₹)</Label>
                <Input
                  type="number"
                  placeholder="Enter MRP"
                  value={productForm.compare_at_price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, compare_at_price: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Stock</Label>
                <Input
                  type="number"
                  placeholder="Enter stock quantity"
                  value={productForm.stock}
                  onChange={(e) =>
                    setProductForm({ ...productForm, stock: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Badge</Label>
                <Input
                  placeholder="Enter product badge"
                  value={productForm.badge}
                  onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Image Preset</Label>
                <select
                  value={productForm.image_url}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image_url: e.target.value })
                  }
                  className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img} value={img}>
                      {img.replace("/images/", "")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>Subtitle</Label>
              <Input
                value={productForm.subtitle}
                onChange={(e) => setProductForm({ ...productForm, subtitle: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Description *</Label>
              <Textarea
                required
                value={productForm.description}
                onChange={(e) =>
                  setProductForm({ ...productForm, description: e.target.value })
                }
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-medium">
              {[
                { key: "is_bestseller", label: "Bestseller" },
                { key: "is_trending", label: "Trending" },
                { key: "is_festive", label: "Festive" },
                { key: "is_deal", label: "Value Deal" },
              ].map((flag) => (
                <label key={flag.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(productForm[flag.key as keyof typeof productForm])}
                    onChange={(e) =>
                      setProductForm({ ...productForm, [flag.key]: e.target.checked })
                    }
                  />
                  {flag.label}
                </label>
              ))}
            </div>

            <Button type="submit" className="w-full">
              {editingProduct ? "Save Changes" : "Create Sweet SKU"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
