# DAWN Brand Integration Guide

## Brand Assets from Drive

**Drive Folder**: https://drive.google.com/drive/folders/1qg8O35K1SAB4tCcasXUyCCYFC66_H9p1

### Key Assets to Download:
1. **DAWN_BRAND_KIT.pdf** - Complete brand guidelines
2. **LOGOS_DAWN.rar** - Logo variations (main, wordmark, icon only)
3. **DAWN_Antennas.png** - Antenna imagery for hero section
4. **DAWN_HH_Covered_4.2.png** - Hardware/deployment visualization
5. **Deployer_Network_DAWN Signup v03.jpg** - Network visualization

## DAWN Color Palette

### Primary Colors (Sunrise Gradient Theme)
```css
/* Cyan to Emerald Base */
--dawn-cyan-500: #06b6d4;
--dawn-cyan-400: #22d3ee;
--dawn-emerald-500: #10b981;
--dawn-emerald-400: #34d399;

/* Sunrise Accent */
--dawn-orange-500: #f97316;
--dawn-yellow-400: #facc15;

/* Dark Background */
--dawn-bg-dark: #0a0a0a;
--dawn-bg-darker: #050505;

/* Glassmorphism Effects */
--dawn-glass-bg: rgba(255, 255, 255, 0.05);
--dawn-glass-border: rgba(255, 255, 255, 0.1);
```

### Gradient Definitions
```css
/* Primary Hero Gradient */
.dawn-gradient-primary {
  background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
}

/* Sunrise Gradient (Praise the Sun) */
.dawn-gradient-sunrise {
  background: linear-gradient(135deg, #06b6d4 0%, #10b981 50%, #f97316 100%);
}

/* Radial Background */
.dawn-bg-radial {
  background: radial-gradient(circle at top, rgba(6, 182, 212, 0.15), transparent 50%),
              radial-gradient(circle at bottom, rgba(16, 185, 129, 0.12), transparent 60%),
              #0a0a0a;
}
```

## Typography

**Primary Font**: Inter or Geist (currently using Geist)
**Monospace**: Geist Mono or JetBrains Mono

### Text Hierarchy
- Hero Heading: 3.5-4rem, font-weight: 700
- Section Heading: 1.875-2.25rem, font-weight: 600
- Body: 1rem, font-weight: 400
- Caption: 0.875rem, font-weight: 400

## Key Messaging

### Tagline
"Praise the Sun" - Self-sovereign dawn of user-owned internet

### Value Propositions
1. **User-Owned Network**: Every household becomes a sovereign internet provider
2. **Decentralized Broadband**: Peer-to-peer marketplace built on Solana
3. **Black Box Power**: DePIN-ready router for bandwidth, AI, and privacy

### CipherMesh Sentinel Positioning
"Turn every DAWN Black Box into a sovereign bandwidth defense and intelligence node"

## Visual Style Guide

### Design Principles
1. **Cypherpunk Aesthetic**: Dark, secure, technical
2. **Sunrise Theme**: Gradients from dark to light (cyan → emerald → orange)
3. **Glassmorphism**: Frosted glass effects with backdrop blur
4. **Data Visualization**: Clean, modern charts and metrics
5. **Depth**: Layered shadows and elevation

### UI Elements
- **Cards**: Dark background with subtle white border, glassmorphic
- **Buttons**: Gradient (cyan-500 to emerald-500), bold text
- **Inputs**: Dark with cyan focus ring
- **Status Badges**: Color-coded (emerald=active, cyan=pending, amber=disputed, gray=closed)
- **Icons**: Lucide React icons preferred

## Animation Guidelines

### Micro-interactions
- **Hover**: Subtle lift (translateY(-2px)) + glow
- **Press**: Scale(0.98)
- **Load**: Fade in with stagger (0.1s delay between elements)
- **Transition**: 200-300ms ease-in-out

### Page Load
1. Hero fades in (0.5s)
2. Stats counter animates up
3. Cards stagger in (0.1s delay each)

## Asset Integration Checklist

- [x] Create brand guide documentation
- [ ] Download DAWN logo SVG/PNG from drive
- [ ] Download antenna imagery for hero
- [ ] Download Black Box hardware photos
- [ ] Add favicon with DAWN branding
- [ ] Create Open Graph images for social sharing
- [ ] Integrate color palette into globals.css
- [ ] Update all gradient uses to match DAWN theme
- [ ] Add DAWN logo to header/footer
- [ ] Include "Praise the Sun" narrative in copy

