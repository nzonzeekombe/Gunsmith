import { FormEvent, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { FirearmCategory, FirearmProduct } from '../types';
import { CATEGORIES } from '../data/catalog';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: FirearmProduct) => void;
}

export function AddProductModal({ open, onClose, onSave }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FirearmCategory>('Handguns');
  const [caliber, setCaliber] = useState('');
  const [action, setAction] = useState('Semi-Auto');
  const [barrelLength, setBarrelLength] = useState('');
  const [capacity, setCapacity] = useState('');
  const [finish, setFinish] = useState('');
  const [price, setPrice] = useState('');
  const [inStockCount, setInStockCount] = useState('1');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const resetForm = () => {
    setName('');
    setCategory('Handguns');
    setCaliber('');
    setAction('Semi-Auto');
    setBarrelLength('');
    setCapacity('');
    setFinish('');
    setPrice('');
    setInStockCount('1');
    setSummary('');
    setDescription('');
    setImageUrl('');
    setUploadedImages([]);
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const selected = Array.from(files).slice(0, 5);
    selected.forEach((file) => {
      if (file.size > 1.2 * 1024 * 1024) {
        setError('Each uploaded image should be under 1.2 MB to save reliably in browser storage.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev.slice(0, 4), reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedPrice = Number.parseFloat(price);
    const parsedStock = Math.max(1, Number.parseInt(inStockCount, 10) || 1);

    if (!name.trim() || !caliber.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Please enter a product name, caliber, and valid price greater than 0.');
      return;
    }

    const gallery = [
      ...uploadedImages,
      ...(imageUrl.trim() ? [imageUrl.trim()] : []),
    ];

    if (gallery.length === 0) {
      setError('Please upload at least one product photo or provide an image URL.');
      return;
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const catCode = category === 'Handguns' ? 'HG' : category === 'Rifles' ? 'RF' : 'SG';
    const sku = `BPS-${catCode}-${String(Math.floor(4000 + Math.random() * 5999))}`;
    const trimmedSummary =
      summary.trim() || `${caliber.trim()} ${name.trim()} available for pickup or FFL shipping.`;

    const newProduct: FirearmProduct = {
      id: `custom-${slug}-${Date.now()}`,
      sku,
      name: name.trim(),
      category,
      caliber: caliber.trim(),
      action: action.trim() || 'Standard Action',
      barrelLength: barrelLength.trim() || 'Standard',
      capacity: capacity.trim() || 'Standard',
      weight: 'See store specs',
      finish: finish.trim() || 'Factory Finish',
      price: parsedPrice,
      inStockCount: parsedStock,
      pickupReadyText: 'Ready for pickup or regulated delivery',
      image: gallery[0],
      gallery: gallery.length > 1 ? gallery : undefined,
      summary: trimmedSummary,
      description: description.trim() || trimmedSummary,
      includedItems: [
        'Safety lock & transfer documentation',
        'Inspection verified prior to Form 4473',
      ],
      specs: [
        { label: 'Caliber / Gauge', value: caliber.trim() },
        { label: 'Action', value: action.trim() || 'Standard Action' },
        { label: 'Barrel Length', value: barrelLength.trim() || 'Standard' },
        { label: 'Capacity', value: capacity.trim() || 'Standard' },
        { label: 'Finish', value: finish.trim() || 'Factory Finish' },
      ],
      ageMinimum: 21,
      seo: {
        title: `${name.trim()} | BOSS PRO SHOP`,
        description: trimmedSummary.slice(0, 158),
        keywords: [name.trim(), caliber.trim(), category, sku, 'BOSS PRO SHOP'],
      },
      isUserAdded: true,
    };

    onSave(newProduct);
    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141714]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DEDBD3] px-6 py-4">
          <div>
            <h2 id="add-product-title" className="font-display text-lg font-bold text-[#181B18]">
              Add New Product
            </h2>
            <p className="text-xs text-[#525752]">
              Saved locally in this browser with full SEO metadata and Product Page Notice.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close add product modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#DEDBD3] text-[#181B18] transition-colors hover:bg-[#F6F5F1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Photos */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#181B18]">
              Product Photos (up to 5) *
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#B8B4AA] bg-[#F6F5F1] px-4 py-5 text-xs font-medium text-[#181B18] transition-colors hover:border-[#1F3028]">
              <ImagePlus className="h-4 w-4 text-[#1F3028]" aria-hidden="true" />
              <span>Upload photos from your device (JPG / PNG)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFileChange(e.target.files)}
                className="sr-only"
              />
            </label>

            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedImages.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-16 w-20 overflow-hidden rounded-sm border border-[#DEDBD3]"
                  >
                    <img src={src} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute right-0.5 top-0.5 rounded-sm bg-[#181B18]/80 p-0.5 text-[#FFFFFF]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or paste an image URL / local path"
              className="w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-xs text-[#181B18] focus:border-[#1F3028] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="block text-xs font-medium text-[#181B18]">
                Product Name *
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Custom 1911 .45 ACP"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-medium text-[#181B18]">
                Category *
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as FirearmCategory)}
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-caliber" className="block text-xs font-medium text-[#181B18]">
                Caliber / Gauge *
              </label>
              <input
                id="prod-caliber"
                type="text"
                required
                value={caliber}
                onChange={(e) => setCaliber(e.target.value)}
                placeholder=".45 ACP"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-medium text-[#181B18]">
                Price (USD) *
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1299.00"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 font-mono text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-medium text-[#181B18]">
                Quantity in Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                min="1"
                value={inStockCount}
                onChange={(e) => setInStockCount(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 font-mono text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-action" className="block text-xs font-medium text-[#181B18]">
                Action
              </label>
              <input
                id="prod-action"
                type="text"
                value={action}
                onChange={(e) => setAction(e.target.value)}
                placeholder="Single-Action Semi-Auto"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prod-barrel" className="block text-xs font-medium text-[#181B18]">
                Barrel Length
              </label>
              <input
                id="prod-barrel"
                type="text"
                value={barrelLength}
                onChange={(e) => setBarrelLength(e.target.value)}
                placeholder="5.0 in"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prod-capacity" className="block text-xs font-medium text-[#181B18]">
                Capacity
              </label>
              <input
                id="prod-capacity"
                type="text"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="8 + 1 rounds"
                className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-finish" className="block text-xs font-medium text-[#181B18]">
              Finish / Grips
            </label>
            <input
              id="prod-finish"
              type="text"
              value={finish}
              onChange={(e) => setFinish(e.target.value)}
              placeholder="Bead-Blasted Stainless Steel"
              className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-summary" className="block text-xs font-medium text-[#181B18]">
              Short Summary
            </label>
            <input
              id="prod-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-line highlight shown on catalog card"
              className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-medium text-[#181B18]">
              Full Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details, included magazines/accessories, condition notes..."
              className="mt-1.5 w-full rounded-sm border border-[#DEDBD3] px-3 py-2 text-sm text-[#181B18] focus:border-[#1F3028] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-900"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#DEDBD3] pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-sm border border-[#DEDBD3] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#181B18] transition-colors hover:border-[#181B18]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-sm bg-[#1F3028] px-5 py-2.5 text-xs font-semibold text-[#F6F5F1] transition-colors hover:bg-[#2A4036]"
            >
              Publish Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
