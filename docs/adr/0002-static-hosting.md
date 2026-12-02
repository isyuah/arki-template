# Build with the latest Astro, deploy static output to EdgeOne Makers

Arki is a fully static Astro 7 site. Astro adapters are only needed for on-demand rendering, so this project uses none. The site is built locally or in GitHub Actions with Node 22+ and the latest Astro, then the `dist` output is deployed to EdgeOne Makers; the host's framework template version therefore does not constrain Astro. The domain is ICP-filed and most readers are in mainland China, so EdgeOne Makers' China site is the deployment target.
