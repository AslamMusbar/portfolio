from django.shortcuts import render, redirect
from django.http import HttpResponse
from django.urls import reverse
from django.views.decorators.csrf import csrf_exempt
from django.core.mail import send_mail
from django.conf import settings
from .models import Contact


# Create your views here.

def index(request):
    return render(request, "index.html")

def contact(request):
    return render(request, "contact.html")

def gallery(request):
    return render(request, "gallery.html")

def project(request):
    return render(request, "project.html")

def about(request):
    return render(request, "about.html")

def terms(request):
    return render(request, "terms.html")

def privacy(request):
    return render(request, "privacy.html")


# Freelance projects shown on /freelance/. Add a new dict here to showcase another project.
FREELANCE_PROJECTS = [
    {
        "name": "Jeyachandra Hospital",
        "url": "https://jeyachandrahospital.com/",
        "domain": "jeyachandrahospital.com",
        "category": "Healthcare Website",
        "icon": "fa-briefcase-medical",
        "location": "Authoor, Thoothukudi, Tamil Nadu",
        "logo": "assets/images/freelance/jeyachandra/logo.png",
        "cover": "assets/images/freelance/jeyachandra/screenshot.jpg",
        "summary": (
            "A complete website for a multispeciality hospital serving Authoor and Thoothukudi since 1999. "
            "It presents the hospital's 24/7 emergency care, specialist doctors, services and facilities, "
            "and makes it easy for patients to call or book an appointment."
        ),
        "highlights": [
            "Hero section with key trust signals: 24/7 emergency, 100+ specialists and 25+ years of service",
            "Medical services and specialist doctor profiles with photos and qualifications",
            "Infrastructure gallery: operation theatre, laboratory, scan room, pharmacy and wards",
            "Patient testimonials and an FAQ covering location, timings, services and emergencies",
            "One-tap call buttons for appointments and emergencies",
            "SEO-ready pages with meta tags and social sharing previews",
            "Fully responsive layout for mobile, tablet and desktop",
        ],
        "stats": [
            {"value": "24/7", "label": "Emergency info"},
            {"value": "100+", "label": "Specialists listed"},
            {"value": "25+", "label": "Years of service"},
        ],
        "tags": ["Django", "Python", "HTML5", "CSS3", "JavaScript", "Responsive", "SEO"],
        "gallery": [
            {"src": "assets/images/freelance/jeyachandra/operation-theatre.jpg", "alt": "Operation theatre"},
            {"src": "assets/images/freelance/jeyachandra/lab.jpg", "alt": "Computerised laboratory"},
            {"src": "assets/images/freelance/jeyachandra/ward.jpg", "alt": "Inpatient ward"},
        ],
    },
    {
        "name": "A3 Corp",
        "url": "https://a3-corp.alwaysdata.net/",
        "domain": "a3-corp.alwaysdata.net",
        "category": "Company Website",
        "icon": "fa-building",
        "location": "",
        "logo": "assets/images/freelance/a3corp/logo.jpg",
        "cover": "assets/images/freelance/a3corp/screenshot.jpg",  # leave "" to show the branded logo cover
        "summary": (
            "The company website for A3 Corp, a technology company offering web development, mobile apps, "
            "AI & ML, digital marketing, cloud and cybersecurity services. Designed as a premium, "
            "animation-rich experience that presents the brand, its services and its client work."
        ),
        "highlights": [
            "Bold hero section with animated counters for clients, projects, years and experts",
            "Continuously scrolling service ticker and six detailed service cards",
            "\"Who We Are\" and \"Meet the Founder\" sections that tell the brand story",
            "Four-step process timeline: Discover, Design, Develop, Deploy",
            "Client portfolio showcase featuring the Jeyachandra Hospital project",
            "Scroll-triggered animations built with GSAP ScrollTrigger and AOS",
            "Responsive Bootstrap 5 layout for mobile, tablet and desktop",
        ],
        "stats": [
            {"value": "6", "label": "Services showcased"},
            {"value": "4", "label": "Step process"},
            {"value": "2022", "label": "Since"},
        ],
        "tags": ["Django", "Bootstrap 5", "GSAP", "AOS", "JavaScript", "HTML5", "CSS3"],
        "gallery": [],
    },
]


WHATSAPP_NUMBER = "918220035475"  # receives "Start a similar project" enquiries


def _whatsapp_link(message):
    from urllib.parse import quote
    return f"https://wa.me/{WHATSAPP_NUMBER}?text={quote(message)}"


def freelance(request):
    projects = []
    for p in FREELANCE_PROJECTS:
        message = (
            f"Hi Aslam, I saw the {p['name']} project ({p['url']}) on your portfolio "
            f"and I'd like a similar {p['category'].lower()} built for me. Can we discuss?"
        )
        projects.append({**p, "whatsapp_url": _whatsapp_link(message)})
    return render(request, "freelance.html", {"projects": projects})


@csrf_exempt
def contact_submit(request):
    if request.method == "POST":
        name = request.POST.get("name")
        phone = request.POST.get("phone")
        email = request.POST.get("email")
        subject = request.POST.get("subject")
        message_text = request.POST.get("message")

        # Basic validation
        if not all([name, phone, email, message_text]):
            return HttpResponse("Please fill all required fields.", status=400)

        # Save to model
        Contact.objects.create(
            name=name,
            phone=phone,
            email=email,
            subject=subject,
            message=message_text
        )

        # Send email notification
        email_subject = f"New Contact Form Submission: {subject or 'No Subject'}"
        email_message = f"""
You have received a new contact form submission from your portfolio website.

Details:
--------------------------
Name: {name}
Email: {email}
Phone: {phone}
Subject: {subject or 'N/A'}

Message:
{message_text}
--------------------------

You can reply directly to this email to respond to {name}.
        """
        try:
            send_mail(
                subject=email_subject,
                message=email_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[settings.CONTACT_EMAIL],
                fail_silently=False,
            )
        except Exception as e:
            print(f"Email error: {e}")  # Check terminal for error

        return HttpResponse("Thank you! We'll get in touch soon.")

    return HttpResponse("Invalid request method.", status=405)


def _base_url(request):
    """Prefer the configured public URL; fall back to the current host."""
    return getattr(settings, "SITE_URL", "").rstrip("/") or f"{request.scheme}://{request.get_host()}"


def sitemap(request):
    base = _base_url(request)
    pages = [
        {"name": "index", "priority": "1.0", "changefreq": "weekly"},
        {"name": "about", "priority": "0.8", "changefreq": "monthly"},
        {"name": "project", "priority": "0.8", "changefreq": "monthly"},
        {"name": "freelance", "priority": "0.8", "changefreq": "monthly"},
        {"name": "gallery", "priority": "0.6", "changefreq": "monthly"},
        {"name": "contact", "priority": "0.7", "changefreq": "yearly"},
        {"name": "terms", "priority": "0.3", "changefreq": "yearly"},
        {"name": "privacy", "priority": "0.3", "changefreq": "yearly"},
    ]
    urls = [
        {"loc": base + reverse(p["name"]), "priority": p["priority"], "changefreq": p["changefreq"]}
        for p in pages
    ]
    return render(request, "sitemap.xml", {"urls": urls}, content_type="application/xml")


def robots(request):
    base = _base_url(request)
    return render(request, "robots.txt", {"sitemap_url": base + "/sitemap.xml"}, content_type="text/plain")
