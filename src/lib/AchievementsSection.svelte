<script>
	import { base } from "$app/paths";

	export let experienceItems = [
		{
			image: `${base}/imgs/classic-dark.webp`,
			title: "Back-End AI Engineer Intern — flyRank",
			description:
				"Accepted into the prestigious flyRank AI internship program. flyRank is a forward-thinking AI company focused on building advanced AI solutions. As a Back-End AI Engineer intern, I will be developing robust backend architectures, working with cutting-edge AI technologies, and building scalable APIs.",
			year: "2026",
			tags: ["flyRank", "AI Intern", "Backend", "AI Engineer"],
		},
		{
			image: `${base}/imgs/magdiYacoubCertificate.webp`,
			title: "Software Developer — Magdi Yacoub Heart Foundation",
			description:
				"Completed professional training and development work at Magdi Yacoub Heart Foundation, one of Egypt's leading healthcare institutions. Contributed to building web applications for healthcare management systems.",
			year: "2024",
			tags: ["Healthcare", "Real-World Impact", "Backend Dev"],
		},
		{
			image: `${base}/imgs/ITIDA_NTI_certificate.webp`,
			title: "Full Stack Web Development — NTI & ITIDA",
			description:
				"Intensive full-stack web development program by the National Telecommunication Institute (NTI) and Information Technology Industry Development Agency (ITIDA). Mastered modern web technologies including React, Next.js, Node.js, NestJS, and database management.",
			year: "2025",
			tags: ["NTI Certified", "ITIDA Funded", "Full Stack"],
		},
	];

	export let certificateItems = [
		{
			image: `${base}/imgs/8thPlaceAICompetion.webp`,
			title: "8th Place — Build with AI Hackathon (Google Developer Group)",
			description:
				"Placed 8th university-wide in a 6-hour Build with AI hackathon by Google Developer Group, competing against Engineering, Computing, and other colleges. Teamed up with Youssef Hesham using an AI-native workflow — Antigravity Pro, Gemini CLI, Copilot, and Claude/GPT — with MCP servers giving the AI live access to Supabase and GitHub. Split the app into parallel tasks using session management and Caveman/Brainstorm skills, enabling both teammates to ship independently with zero conflicts. Stack: Next.js, Supabase, Tailwind CSS.",
			year: "2026",
			tags: [
				"8th Place",
				"AI Hackathon",
				"Google GDG",
				"Next.js",
				"Supabase",
				"MCP",
			],
			link: "https://github.com/garma-a/vibe_code",
		},
		{
			image: `${base}/imgs/esEnglishCertificate.webp`,
			title: "C1 Advanced English Certificate — EF SET",
			description:
				"Achieved the C1 Advanced level in English according to the Common European Framework of Reference (CEFR). Demonstrates advanced proficiency in reading, listening, writing, and speaking.",
			year: "2026",
			tags: ["C1 Advanced", "EF SET", "English"],
			link: "https://cert.efset.org/r96o53",
		},
		{
			images: [
				`${base}/imgs/arab_academy_gpa_above_3.5_certificate.webp`,
				`${base}/imgs/ara.webp`,
			],
			title: "Academic Excellence — Arab Academy for Science & Technology",
			description:
				"Achieved a GPA above 3.5 across multiple semesters in Computing & Information Technology at Arab Academy for Science, Technology and Maritime Transport — Aswan Branch. Recognized for consistent academic distinction.",
			year: "2025",
			tags: ["GPA Above 3.5", "CS Student", "AAST"],
		},
	];
</script>

<section class="journey scroll-reveal" id="achievements">
	<div class="container">
		<h2 class="heading">My <span>Journey</span></h2>
		<p class="section-subtitle">
			Milestones and experience along my path
		</p>

		<div class="categories-wrapper">
			<!-- Experience Section -->
			<div class="journey-category">
				<div class="category-header">
					<i class='bx bxs-briefcase'></i>
					<h3>Experience</h3>
				</div>
				<div class="journey-timeline">
					{#each experienceItems as item, index}
						<div
							class="journey-card scroll-reveal-child"
							style="--delay: {index * 0.15}s"
						>
							<div class="card-accent"></div>
							<div class="card-body">
								<div class="card-info">
									<span class="card-year">
										<i class="bx bx-calendar"></i>
										{item.year}
									</span>
									<h3 class="card-title">
										{item.title}
									</h3>
									<p class="card-description">
										{item.description}
									</p>
									<div class="card-tags">
										{#each item.tags as tag}
											<span class="tag">{tag}</span>
										{/each}
									</div>
								</div>
								<div class="card-media">
									<div class="card-image single-image">
										<img src={item.image} alt={item.title} loading="lazy" decoding="async" />
										<div class="image-hover">
											<a href={item.link ?? item.image} target="_blank" rel="noopener noreferrer" class="view-link">
												<i class="bx {item.link ? 'bx-link-external' : 'bx-expand'}"></i>
												{item.link ? "View Repo" : "View"}
											</a>
										</div>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Certificates & Competitions Section -->
			<div class="journey-category">
				<div class="category-header">
					<i class='bx bxs-certification'></i>
					<h3>Certificates & Competitions</h3>
				</div>
				<div class="journey-timeline">
					{#each certificateItems as item, index}
						<div
							class="journey-card scroll-reveal-child"
							style="--delay: {index * 0.15}s"
						>
							<div class="card-accent"></div>
							<div class="card-body">
								<div class="card-info">
									<span class="card-year">
										<i class="bx bx-calendar"></i>
										{item.year}
									</span>
									<h3 class="card-title">
										{item.title}
									</h3>
									<p class="card-description">
										{item.description}
									</p>
									<div class="card-tags">
										{#each item.tags as tag}
											<span class="tag">{tag}</span>
										{/each}
									</div>
								</div>
								
								<div class="card-media">
									{#if item.images}
										<div class="card-images-stack">
											{#each item.images as img}
												<div class="stacked-image">
													<img src={img} alt={item.title} loading="lazy" decoding="async" />
													<div class="image-hover">
														<a href={img} target="_blank" rel="noopener noreferrer" class="view-link">
															<i class="bx bx-expand"></i> View
														</a>
													</div>
												</div>
											{/each}
										</div>
									{:else}
										<div class="card-image single-image">
											<img src={item.image} alt={item.title} loading="lazy" decoding="async" />
											<div class="image-hover">
												<a href={item.link ?? item.image} target="_blank" rel="noopener noreferrer" class="view-link">
													<i class="bx {item.link ? 'bx-link-external' : 'bx-expand'}"></i>
													{item.link ? "View Repo" : "View"}
												</a>
											</div>
										</div>
									{/if}
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.journey {
		background: var(--bg-color);
		position: relative;
		overflow: hidden;
		padding: 10rem 2rem;
	}

	.journey::before {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: radial-gradient(
				ellipse 50% 40% at 80% 20%,
				rgba(150, 164, 180, 0.08),
				transparent
			),
			radial-gradient(
				ellipse 60% 50% at 20% 80%,
				rgba(150, 164, 180, 0.06),
				transparent
			);
		pointer-events: none;
	}

	.container {
		max-width: 100rem;
		width: 100%;
		margin: 0 auto;
		position: relative;
		z-index: 2;
	}

	.heading {
		font-size: 4.5rem;
		font-weight: 700;
		text-align: center;
		margin-bottom: 1.5rem;
		color: var(--white);
	}

	.heading span {
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.section-subtitle {
		text-align: center;
		font-size: 1.6rem;
		color: var(--text-muted);
		margin-bottom: 6rem;
	}

	.categories-wrapper {
		display: flex;
		flex-direction: column;
		gap: 8rem;
	}

	.category-header {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-bottom: 4rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--border-color);
	}

	.category-header i {
		font-size: 3rem;
		color: var(--primary-light);
		background: rgba(150, 164, 180, 0.1);
		padding: 1rem;
		border-radius: 1rem;
	}

	.category-header h3 {
		font-size: 2.8rem;
		font-weight: 600;
		color: var(--white);
	}

	/* Timeline */
	.journey-timeline {
		display: flex;
		flex-direction: column;
		gap: 3.5rem;
		position: relative;
		padding-left: 4rem;
	}

	.journey-timeline::before {
		content: "";
		position: absolute;
		left: 1rem;
		top: 0;
		width: 2px;
		height: 100%;
		background: linear-gradient(
			180deg,
			var(--primary) 0%,
			var(--accent) 50%,
			transparent 100%
		);
		border-radius: 2px;
	}

	/* Card */
	.journey-card {
		position: relative;
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid var(--border-color);
		border-radius: 1.5rem;
		overflow: hidden;
		transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), color 0.5s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.journey-card::before {
		content: "";
		position: absolute;
		left: -3.5rem;
		top: 2.5rem;
		width: 1.4rem;
		height: 1.4rem;
		background: var(--primary);
		border-radius: 50%;
		box-shadow:
			0 0 0 4px rgba(255, 90, 31, 0.2),
			0 0 20px rgba(255, 90, 31, 0.3);
		z-index: 2;
		transition: transform 0.3s ease, opacity 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
	}

	.journey-card:hover::before {
		transform: scale(1.4);
		box-shadow:
			0 0 0 6px rgba(255, 90, 31, 0.3),
			0 0 30px rgba(255, 90, 31, 0.4);
	}

	.journey-card:hover {
		border-color: rgba(255, 90, 31, 0.3);
		transform: translateX(8px);
		box-shadow:
			0 10px 40px rgba(0, 0, 0, 0.3),
			0 0 60px rgba(255, 90, 31, 0.08);
	}

	.card-accent {
		height: 3px;
		background: var(--gradient-primary);
	}

	.card-body {
		display: flex;
		align-items: stretch;
		gap: 3rem;
		padding: 3rem;
	}

	.card-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}

	.card-year {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 1.3rem;
		font-weight: 600;
		color: var(--primary-light);
		background: rgba(255, 90, 31, 0.1);
		padding: 0.5rem 1.4rem;
		border-radius: 5rem;
		margin-bottom: 1.5rem;
		width: fit-content;
	}

	.card-year i {
		font-size: 1.4rem;
	}

	.card-title {
		font-size: 2rem;
		font-weight: 700;
		color: var(--white);
		margin-bottom: 1rem;
		line-height: 1.4;
	}

	.card-description {
		font-size: 1.4rem;
		color: var(--text-color);
		line-height: 1.8;
		margin-bottom: 2rem;
	}

	.card-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-top: auto;
	}

	.tag {
		font-size: 1.1rem;
		font-weight: 600;
		color: var(--accent-secondary);
		background: rgba(150, 164, 180, 0.12);
		padding: 0.4rem 1.2rem;
		border-radius: 5rem;
		border: 1px solid rgba(150, 164, 180, 0.2);
		letter-spacing: 0.02em;
	}

	/* Media */
	.card-media {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	/* Single Image */
	.card-image.single-image {
		position: relative;
		width: 24rem;
		height: 18rem;
		border-radius: 1rem;
		overflow: hidden;
		border: 1px solid var(--border-color);
	}

	.card-image img, .stacked-image img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.5s ease;
	}

	.journey-card:hover .card-image img, .journey-card:hover .stacked-image img {
		transform: scale(1.05);
	}

	/* Stacked Images */
	.card-images-stack {
		position: relative;
		width: 26rem;
		height: 20rem;
		perspective: 1000px;
	}

	.stacked-image {
		position: absolute;
		width: 18rem;
		height: 14rem;
		border-radius: 1rem;
		overflow: hidden;
		border: 3px solid rgba(255, 255, 255, 0.05);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
		transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), color 0.5s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.stacked-image:nth-child(1) {
		top: 1rem;
		left: 1rem;
		z-index: 2;
		transform: rotate(-3deg);
	}

	.stacked-image:nth-child(2) {
		bottom: 1rem;
		right: 1rem;
		z-index: 1;
		transform: rotate(4deg);
	}

	.card-images-stack:hover .stacked-image:nth-child(1) {
		transform: translateY(-10px) translateX(-5px) rotate(-6deg) scale(1.05);
		border-color: rgba(255, 90, 31, 0.3);
	}

	.card-images-stack:hover .stacked-image:nth-child(2) {
		transform: translateY(10px) translateX(5px) rotate(6deg) scale(1.05);
		border-color: rgba(150, 164, 180, 0.3);
	}

	/* Hover Effect */
	.image-hover {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.card-image:hover .image-hover, .stacked-image:hover .image-hover {
		opacity: 1;
	}

	.view-link {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.8rem 1.8rem;
		background: var(--gradient-primary);
		color: var(--white);
		border-radius: 5rem;
		font-size: 1.3rem;
		font-weight: 600;
		transition: transform 0.3s ease;
	}

	.view-link:hover {
		transform: scale(1.08);
	}

	.view-link i {
		font-size: 1.6rem;
	}

	/* Responsive */
	@media (max-width: 991px) {
		.journey {
			padding: 8rem 4%;
		}
	}

	@media (max-width: 768px) {
		.heading {
			font-size: 3.5rem;
		}

		.category-header h3 {
			font-size: 2.2rem;
		}

		.card-body {
			flex-direction: column;
		}

		.card-media {
			width: 100%;
			justify-content: flex-start;
		}

		.card-image.single-image {
			width: 100%;
			height: 20rem;
		}

		.card-images-stack {
			width: 100%;
			min-height: 24rem;
			display: block;
		}

		.stacked-image {
			width: 65%;
			height: 18rem;
		}
		
		.stacked-image:nth-child(1) {
			top: 0;
			left: 0;
		}
		
		.stacked-image:nth-child(2) {
			bottom: 2rem;
			right: 0;
		}

		.card-title {
			font-size: 1.8rem;
		}

		.journey-timeline {
			padding-left: 3rem;
		}

		.journey-card::before {
			left: -2.5rem;
			width: 1.2rem;
			height: 1.2rem;
		}
	}

	@media (max-width: 520px) {
		.heading {
			font-size: 3rem;
		}

		.category-header h3 {
			font-size: 2rem;
		}

		.card-body {
			padding: 2rem;
		}

		.card-image.single-image {
			height: 16rem;
		}

		.card-images-stack {
			min-height: 20rem;
		}

		.stacked-image {
			height: 14rem;
		}

		.card-title {
			font-size: 1.6rem;
		}

		.card-description {
			font-size: 1.3rem;
		}

		.journey-timeline {
			padding-left: 2.5rem;
		}

		.journey-timeline::before {
			left: 0.8rem;
		}

		.journey-card::before {
			left: -2.2rem;
			width: 1rem;
			height: 1rem;
		}
	}
</style>
