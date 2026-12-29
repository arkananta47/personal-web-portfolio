from datetime import date

from sqlalchemy.orm import Session

from app.auth import hash_password
from app.config import get_settings
from app.models import (
    Achievement,
    Activity,
    AdminUser,
    Certification,
    Education,
    Experience,
    Profile,
    Project,
)


def seed_database(db: Session) -> None:
    """Idempotently populate starter profile, LinkedIn-style sections, projects, and activities."""
    settings = get_settings()

    # 1. Admin account (only seeded when ADMIN_EMAIL & ADMIN_PASSWORD are provided via env)
    admin_email = settings.admin_email.strip().lower()
    if admin_email and settings.admin_password:
        admin = db.query(AdminUser).filter(AdminUser.email == admin_email).first()
        if admin is None:
            db.add(
                AdminUser(
                    email=admin_email,
                    full_name=settings.admin_name,
                    password_hash=hash_password(settings.admin_password),
                )
            )

    # 2. Profile (single row)
    if db.query(Profile).count() == 0:
        db.add(
            Profile(
                full_name="Aqil Alqadri",
                callsign="Data Enthusiast",
                headline=(
                    "Informatics Engineering Student at ITS · Focused on Data Analysis, SQL & Statistics"
                ),
                bio=(
                    "I am Muh. Aqil Alqadri Syahid, an undergraduate student majoring in "
                    "Informatics Engineering (S1 Teknik Informatika) at Institut Teknologi "
                    "Sepuluh Nopember (ITS).\n\n"
                    "My main interest is data: cleaning messy datasets, running exploratory "
                    "analysis, writing analytical SQL queries, building clear charts and "
                    "dashboards, and learning practical statistical and machine learning methods. "
                    "I keep this page to document projects, experiences, coursework, and "
                    "activities along the way."
                ),
                location="Surabaya, Indonesia",
                home_base_code="ITS",
                email="",
                github_url="https://github.com/arkananta47",
                linkedin_url="https://www.linkedin.com/in/muhaqilalqadri/",
                website_url="",
                avatar_url="",
                resume_url="",
                availability="Open to data internships & research",
                skills=[
                    "Python",
                    "SQL",
                    "PostgreSQL",
                    "Pandas",
                    "NumPy",
                    "Data Cleaning",
                    "Exploratory Data Analysis",
                    "Data Visualization",
                    "Matplotlib",
                    "Seaborn",
                    "Excel",
                    "Looker Studio / Power BI",
                    "Statistics",
                    "Scikit-Learn",
                    "Jupyter Notebook",
                ],
                years_experience="S1 - ITS",
            )
        )

    # 3. Education
    if db.query(Education).count() == 0:
        db.add(
            Education(
                institution="Institut Teknologi Sepuluh Nopember (ITS)",
                degree="Bachelor of Engineering (S1)",
                field_of_study="Informatics Engineering (Teknik Informatika)",
                start_date="2023",
                end_date="Present",
                is_current=True,
                gpa="",
                location="Surabaya, Indonesia",
                activities_societies="",
                description=(
                    "Undergraduate coursework covering probability & statistics, databases, "
                    "algorithms, and data mining. (Edit start year, GPA, and organizations in Admin.)"
                ),
                sort_order=1,
            )
        )

    # 4. Experience
    if db.query(Experience).count() == 0:
        db.add_all(
            [
                Experience(
                    title="Data Analyst Intern (Sample)",
                    company="Replace with your organization",
                    employment_type="Internship",
                    location="Surabaya, Indonesia",
                    location_type="Hybrid",
                    start_date="Jun 2025",
                    end_date="Aug 2025",
                    is_current=False,
                    description=(
                        "Queried relational tables with SQL, cleaned operational spreadsheets in "
                        "Python, and summarized weekly metrics in a spreadsheet/BI dashboard."
                    ),
                    skills=["SQL", "Python", "Pandas", "Data Visualization"],
                    sort_order=1,
                ),
                Experience(
                    title="Student Organization / Lab Role (Sample)",
                    company="ITS Campus Community",
                    employment_type="Organization",
                    location="Surabaya, Indonesia",
                    location_type="On-site",
                    start_date="2024",
                    end_date="Present",
                    is_current=True,
                    description=(
                        "Replace this placeholder with your real committee, lab assistant, or "
                        "organization experience via the Admin panel."
                    ),
                    skills=["Data Analysis", "Excel", "Reporting"],
                    sort_order=2,
                ),
            ]
        )

    # 5. Certifications
    if db.query(Certification).count() == 0:
        db.add_all(
            [
                Certification(
                    name="SQL & Data Analysis Course (Sample)",
                    issuing_organization="Course Provider",
                    issue_date="2025",
                    expiration_date="",
                    credential_id="",
                    credential_url="",
                    sort_order=1,
                ),
                Certification(
                    name="Python for Data Analysis (Sample)",
                    issuing_organization="Course Provider",
                    issue_date="2024",
                    expiration_date="",
                    credential_id="",
                    credential_url="",
                    sort_order=2,
                ),
            ]
        )

    # 6. Achievements / Honors & Awards
    if db.query(Achievement).count() == 0:
        db.add(
            Achievement(
                title="Data Competition Finalist (Sample)",
                issuer="Competition Organizer",
                date_label="2025",
                description=(
                    "Analyzed a public dataset, validated hypotheses, and presented findings. "
                    "Edit or delete this sample entry from Admin."
                ),
                link_url="",
                sort_order=1,
            )
        )

    # 7. Data Projects
    if db.query(Project).count() == 0:
        starter_projects = [
            Project(
                flight_code="DA-01",
                title="Customer Churn Exploratory Analysis",
                summary="Cleaned customer subscription data, explored churn patterns by tenure and contract type, and tested baseline classification models.",
                description=(
                    "Performed missing-value handling, outlier inspection, and feature "
                    "comparisons across contract type, billing method, and customer tenure.\n\n"
                    "Followed up with a simple logistic regression and tree-based baseline to "
                    "measure which factors correlated most strongly with churn. (Sample entry — "
                    "replace with your own notebook and findings in Admin.)"
                ),
                category="Data Analysis",
                route_from="",
                route_to="",
                tech_stack=["Python", "Pandas", "Seaborn", "Scikit-Learn"],
                live_url="",
                repo_url="https://github.com/arkananta47",
                image_url="",
                featured=True,
                year="2026",
                status="Completed",
                sort_order=1,
            ),
            Project(
                flight_code="DA-02",
                title="Sales & Retention Cohort Analysis (SQL)",
                summary="Structured PostgreSQL queries using CTEs and window functions to track monthly revenue trends and repeat-buyer retention.",
                description=(
                    "Modeled transactional records into clean analytical views, then computed "
                    "monthly cohort retention tables, average order value, and top product "
                    "segments purely in SQL.\n\n"
                    "(Sample entry — swap in your dataset, queries, and repo link via Admin.)"
                ),
                category="SQL & Analytics",
                route_from="",
                route_to="",
                tech_stack=["PostgreSQL", "SQL", "Excel", "Data Cleaning"],
                live_url="",
                repo_url="https://github.com/arkananta47",
                image_url="",
                featured=True,
                year="2025",
                status="Completed",
                sort_order=2,
            ),
            Project(
                flight_code="DA-03",
                title="Monthly KPI Reporting Dashboard",
                summary="Interactive spreadsheet and BI dashboard consolidating weekly operational metrics, category filters, and variance checks.",
                description=(
                    "Combined multiple CSV exports into one clean summary table and built "
                    "focused visuals for trend monitoring so non-technical readers can scan "
                    "period-over-period changes quickly.\n\n"
                    "(Sample entry — edit or remove anytime in Admin.)"
                ),
                category="Visualization",
                route_from="",
                route_to="",
                tech_stack=["Power BI", "Excel", "SQL", "Data Visualization"],
                live_url="",
                repo_url="https://github.com/arkananta47",
                image_url="",
                featured=True,
                year="2025",
                status="In Progress",
                sort_order=3,
            ),
        ]
        db.add_all(starter_projects)

    # 8. Past Activities
    if db.query(Activity).count() == 0:
        starter_activities = [
            Activity(
                flight_code="ACT-03",
                title="Data Analysis & SQL Workshop (Sample)",
                category="Workshop",
                organization="Campus Community",
                location="Surabaya, Indonesia",
                activity_date=date(2026, 2, 10),
                date_label="Feb 2026",
                description=(
                    "Hands-on workshop covering data wrangling with Pandas, aggregations in SQL, "
                    "and presenting clear chart summaries. You can attach a photo from Admin."
                ),
                impact="Completed workshop case study",
                link_url="",
                image_url="",
                highlight=True,
            ),
            Activity(
                flight_code="ACT-02",
                title="Data Analytics Competition (Sample)",
                category="Competition",
                organization="University Committee",
                location="Online / Hybrid",
                activity_date=date(2025, 10, 15),
                date_label="Oct 2025",
                description=(
                    "Team case study analyzing real-world survey data, building charts, and "
                    "delivering recommendations to judges."
                ),
                impact="Finalist",
                link_url="",
                image_url="",
                highlight=True,
            ),
            Activity(
                flight_code="ACT-01",
                title="Campus Event Volunteering (Sample)",
                category="Volunteering",
                organization="ITS Student Activity",
                location="Surabaya, Indonesia",
                activity_date=date(2024, 11, 20),
                date_label="Nov 2024",
                description=(
                    "Assisted with registration sheets, attendance tracking, and event "
                    "documentation."
                ),
                impact="80+ participants supported",
                link_url="",
                image_url="",
                highlight=False,
            ),
        ]
        db.add_all(starter_activities)

    db.commit()
