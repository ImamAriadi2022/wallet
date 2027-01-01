"use client"


const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSTestimonialTab() {
  return (
    <div className={sectionClass}>
      <h3 className="font-bold text-lg mb-4">Testimonial Highlights</h3>
      <p className="text-[var(--text-secondary)] text-sm">
        Testimonial highlights diambil dari data Testimonial System NEXAI. 
        Untuk mengelola testimonial, gunakan tab <strong>Testimonial Center</strong> di panel Feedback.
      </p>
    </div>
  )
}
