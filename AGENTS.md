## Design Context

### Users
Dealora serves buyers and sellers in Côte d’Ivoire. Buyers discover and purchase new or used products; sellers publish listings and manage sales.

### Brand Personality
Accessible, reliable, and warm. Interface copy is in French and should feel direct and reassuring.

### Aesthetic Direction
Keep the existing violet/purple brand palette with orange accents, Poppins typography, and light surfaces. The site also supports a dark theme. Use product and shopping photography to support the marketplace story; when text overlays a photo, choose a quiet text area and apply a restrained brand-tinted overlay for consistent contrast.

### Implementation Defaults
- Preserve the detected stack first: Next.js 15 App Router, React 19, and custom CSS tokens in `apps/web/src/styles/globals.css`; the API uses NestJS and Prisma.
- There is no UI component library or web form library in the current frontend. Continue the existing native React/CSS patterns unless the user asks otherwise.
- No table/data-grid or virtualization library is currently used.
- For future choices, prefer explicit user preferences next, and framework-based defaults only when neither the existing project nor the user specifies a choice.

### Design Principles
1. Establish hierarchy with spacing, typography, and grouping before adding decoration.
2. Keep the primary action obvious and product information easy to scan.
3. Use warm accents sparingly against calm violet-tinted surfaces to feel approachable without losing trust.
4. Treat imagery as part of the content: control its crop, protect focal points, and preserve readable text contrast across screen sizes.
