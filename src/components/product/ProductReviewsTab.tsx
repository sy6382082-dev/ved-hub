'use client';

import React, { useState } from 'react';
import { Star, CheckCircle, ThumbsUp, MessageSquare, PenTool, Sparkles, Filter } from 'lucide-react';
import { INITIAL_REVIEWS, Review } from '@/data/reviews';
import { useToast } from '@/components/ui/Toast';

interface ProductReviewsTabProps {
  productId: string;
  productName: string;
  productRating: number;
  productReviewCount: number;
}

export function ProductReviewsTab({
  productId,
  productName,
  productRating,
  productReviewCount,
}: ProductReviewsTabProps) {
  const { showToast } = useToast();

  // Find reviews or fallback to brother set reviews
  const initialList =
    INITIAL_REVIEWS[productId] ||
    INITIAL_REVIEWS['brother-bt5000-4-bottle-multipack'] ||
    INITIAL_REVIEWS['brother-bt5000-set4'] ||
    [];

  const [reviews, setReviews] = useState<Review[]>(initialList);
  const [filterRating, setFilterRating] = useState<'all' | '5' | '4' | '3' | 'critical'>('all');
  const [helpfulVoted, setHelpfulVoted] = useState<Record<string, boolean>>({});

  // Write Review Form State
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [authorInput, setAuthorInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [commentInput, setCommentInput] = useState('');

  const filteredReviews = reviews.filter((r) => {
    if (filterRating === 'all') return true;
    if (filterRating === '5') return r.rating === 5;
    if (filterRating === '4') return r.rating === 4;
    if (filterRating === '3') return r.rating === 3;
    if (filterRating === 'critical') return r.rating <= 2;
    return true;
  });

  const handleHelpfulClick = (id: string) => {
    if (helpfulVoted[id]) return;
    setHelpfulVoted((prev) => ({ ...prev, [id]: true }));
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    showToast('Thanks for your feedback!', 'success');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorInput.trim() || !commentInput.trim() || !titleInput.trim()) {
      showToast('Please fill in your name, title, and comments.', 'error');
      return;
    }

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      productId,
      author: authorInput.trim(),
      location: locationInput.trim() || 'Verified Customer',
      rating: ratingInput,
      title: titleInput.trim(),
      comment: commentInput.trim(),
      date: 'Just now',
      verified: true,
      helpfulCount: 0,
    };

    setReviews([newRev, ...reviews]);
    setShowWriteModal(false);
    setAuthorInput('');
    setLocationInput('');
    setTitleInput('');
    setCommentInput('');
    setRatingInput(5);
    showToast('Your verified review has been published!', 'success');
  };

  // Count distribution
  const count5 = reviews.filter((r) => r.rating === 5).length;
  const count4 = reviews.filter((r) => r.rating === 4).length;
  const count3 = reviews.filter((r) => r.rating === 3).length;
  const countCrit = reviews.filter((r) => r.rating <= 2).length;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Rating Summary Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Overall Big Score */}
        <div className="md:col-span-4 text-center md:text-left space-y-2 md:border-r md:border-slate-200 md:pr-6">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="text-4xl sm:text-5xl font-black text-slate-900">
              {productRating.toFixed(1)}
            </span>
            <div>
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(productRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-500">out of 5 stars</span>
            </div>
          </div>
          <p className="text-xs text-slate-600">
            Based on <strong>{productReviewCount.toLocaleString()}</strong> verified Indian buyer ratings
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowWriteModal(true)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#2874f0] hover:bg-[#1264e8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Write a Product Review</span>
            </button>
          </div>
        </div>

        {/* Right: Star Distribution Bars */}
        <div className="md:col-span-8 space-y-2">
          {[
            { star: 5, count: count5, pct: '68%', color: 'bg-emerald-600' },
            { star: 4, count: count4, pct: '18%', color: 'bg-emerald-500' },
            { star: 3, count: count3, pct: '8%', color: 'bg-amber-500' },
            { star: 2, count: Math.ceil(countCrit / 2), pct: '4%', color: 'bg-orange-500' },
            { star: 1, count: Math.floor(countCrit / 2), pct: '2%', color: 'bg-rose-500' },
          ].map((bar) => (
            <div key={bar.star} className="flex items-center gap-3 text-xs">
              <span className="w-12 font-semibold text-slate-700 flex items-center gap-0.5">
                {bar.star} <Star className="w-3 h-3 fill-amber-400 text-amber-400 inline" />
              </span>
              <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full ${bar.color}`}
                  style={{ width: bar.pct }}
                />
              </div>
              <span className="w-10 text-right text-slate-500 text-[11px] font-mono">{bar.pct}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {[
            { key: 'all', label: `All Reviews (${reviews.length})` },
            { key: '5', label: `5 Stars (${count5})` },
            { key: '4', label: `4 Stars (${count4})` },
            { key: '3', label: `3 Stars (${count3})` },
            { key: 'critical', label: `Critical / 1-2 Stars (${countCrit})` },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilterRating(f.key as typeof filterRating)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterRating === f.key
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500">
          Showing <strong>{filteredReviews.length}</strong> of {reviews.length} reviews
        </span>
      </div>

      {/* 3. Review Cards List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-500 text-xs">
            No reviews match this star rating filter.
          </div>
        ) : (
          filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-xl border border-slate-200/90 bg-white shadow-2xs space-y-3 transition-all hover:border-slate-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                {/* Rating Badge + Headline */}
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-0.5 text-white text-xs font-bold px-2 py-0.5 rounded ${
                      rev.rating >= 4
                        ? 'bg-[#388e3c]'
                        : rev.rating === 3
                        ? 'bg-amber-600'
                        : 'bg-rose-600'
                    }`}
                  >
                    <span>{rev.rating}</span>
                    <Star className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <h4 className="font-bold text-sm text-slate-900">{rev.title}</h4>
                </div>

                <span className="text-[11px] text-slate-400 font-mono">{rev.date}</span>
              </div>

              {/* Review Text */}
              <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

              {/* Buyer & Verification Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="font-bold text-slate-900">{rev.author}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500 text-[11px]">{rev.location}</span>
                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span>Verified Purchase</span>
                    </span>
                  )}
                </div>

                {/* Helpful Button */}
                <button
                  onClick={() => handleHelpfulClick(rev.id)}
                  disabled={helpfulVoted[rev.id]}
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md border transition-colors ${
                    helpfulVoted[rev.id]
                      ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-default'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ThumbsUp className={`w-3 h-3 ${helpfulVoted[rev.id] ? 'text-blue-600' : ''}`} />
                  <span>
                    Helpful ({rev.helpfulCount})
                  </span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. Write Review Modal */}
      {showWriteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <PenTool className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Write a Review</h3>
                  <p className="text-[11px] text-slate-500">{productName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowWriteModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              {/* Star Rating Picker */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Your Overall Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRatingInput(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= ratingInput
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">
                    {ratingInput === 5
                      ? '5/5 - Outstanding'
                      : ratingInput === 4
                      ? '4/5 - Very Good'
                      : ratingInput === 3
                      ? '3/5 - Average / Mixed'
                      : ratingInput === 2
                      ? '2/5 - Below Expectations'
                      : '1/5 - Unsatisfied'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh K."
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City, State</label>
                  <input
                    type="text"
                    placeholder="e.g. Mumbai, Maharashtra"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Review Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 100% Genuine Brother Ink / Crisp Prints"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Detailed Review *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share your experience with print clarity, authenticity hologram, packaging condition, delivery, and value for money..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWriteModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors shadow-xs"
                >
                  Submit Verified Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

