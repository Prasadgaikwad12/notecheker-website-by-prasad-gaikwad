import type {
  AcademicClass,
  BoardName,
  ChapterSyllabus,
  SubjectName,
} from '../types/notes';

export const ACADEMIC_CLASSES: AcademicClass[] = ['Class 11', 'Class 12'];

export const BOARDS: BoardName[] = ['CBSE/NCERT', 'Maharashtra State Board'];

export const SUBJECTS: SubjectName[] = [
  'Physics',
  'Chemistry',
  'Mathematics',
  'Biology',
  'English',
];

export const GENERAL_CHAPTER_OPTION_ID = 'general-chapter';

type SyllabusKey = `${AcademicClass}|${BoardName}|${SubjectName}`;

export const SYLLABUS_CATALOG: Record<SyllabusKey, ChapterSyllabus[]> = {
  // ==================== CLASS 11 - CBSE/NCERT ====================
  'Class 11|CBSE/NCERT|Physics': [
    {
      id: 'cbse-11-phy-motion-straight-line',
      title: 'Motion in a Straight Line',
      unit: 'Kinematics',
      keyConcepts: [
        'Frame of reference, position, path length vs displacement',
        'Average velocity, average speed, instantaneous velocity and acceleration',
        'Uniformly accelerated motion and graphical analysis (x-t, v-t, a-t)',
        'Relative velocity in one dimension and free fall under gravity',
      ],
      coreFormulasAndDefinitions: [
        'v = u + at',
        's = ut + (1/2)at^2',
        'v^2 = u^2 + 2as',
        's_n = u + (a/2)(2n - 1) (distance in nth second)',
        'Instantaneous velocity v = dx/dt; Instantaneous acceleration a = dv/dt',
      ],
      expectedDiagrams: [
        'Position-time (x-t) graph for uniform and accelerated motion',
        'Velocity-time (v-t) graph showing area under curve as displacement',
      ],
      examFocusTopics: [
        'Derivation of kinematic equations using calculus and v-t graphs',
        'Stopping distance and reaction time numericals',
      ],
    },
    {
      id: 'cbse-11-phy-laws-of-motion',
      title: 'Laws of Motion',
      unit: 'Mechanics',
      keyConcepts: [
        'Aristotle fallacy, Galileo law of inertia, Newton First, Second, and Third Laws',
        'Linear momentum, impulse, and conservation of linear momentum',
        'Static, limiting, and kinetic friction; angle of friction and angle of repose',
        'Dynamics of circular motion, banking of roads (level and banked)',
      ],
      coreFormulasAndDefinitions: [
        'F = dp/dt = ma (for constant mass)',
        'Impulse J = F_avg * dt = Delta p',
        'f_s <= mu_s * N and f_k = mu_k * N',
        'Maximum safe speed on banked road: v_max = sqrt(rg * (mu_s + tan theta)/(1 - mu_s tan theta))',
      ],
      expectedDiagrams: [
        'Free Body Diagrams (FBD) for block on inclined plane and pulley systems',
        'Forces acting on a vehicle on a banked curved road',
      ],
      examFocusTopics: [
        'Recoil of a gun and rocket propulsion / momentum conservation',
        'Banking of roads derivation and friction numericals',
      ],
    },
    {
      id: 'cbse-11-phy-work-energy-power',
      title: 'Work, Energy and Power',
      unit: 'Mechanics',
      keyConcepts: [
        'Work done by constant and variable forces',
        'Work-Energy Theorem and Kinetic Energy',
        'Conservative vs non-conservative forces and Potential Energy of a spring',
        'Conservation of mechanical energy and Elastic/Inelastic collisions in 1D & 2D',
      ],
      coreFormulasAndDefinitions: [
        'W = F · d = Fd cos(theta); W = integral(F dx)',
        'Work-Energy Theorem: W_net = Delta K = (1/2)mv^2 - (1/2)mu^2',
        'Spring Potential Energy: U = (1/2)kx^2',
        'Power P = dW/dt = F · v',
      ],
      expectedDiagrams: [
        'Force vs displacement graph showing work as area under curve',
        'Potential and kinetic energy variation for a vibrating spring',
      ],
      examFocusTopics: [
        'Proof of Work-Energy theorem for variable force',
        'Velocities after 1D elastic collision and coefficient of restitution',
      ],
    },
    {
      id: 'cbse-11-phy-thermodynamics',
      title: 'Thermodynamics',
      unit: 'Thermal Physics',
      keyConcepts: [
        'Thermal equilibrium and Zeroth Law of Thermodynamics',
        'Heat, internal energy, work, and First Law of Thermodynamics',
        'Isothermal, adiabatic, isobaric, and isochoric processes',
        'Second Law of Thermodynamics (Kelvin-Planck and Clausius statements), reversible vs irreversible processes',
      ],
      coreFormulasAndDefinitions: [
        'First Law: Delta Q = Delta U + Delta W (Delta W = P Delta V)',
        'Mayer relation: C_p - C_v = R',
        'Isothermal work: W = nRT ln(V_2 / V_1)',
        'Adiabatic relation: PV^gamma = constant; W = nR(T_1 - T_2)/(gamma - 1)',
      ],
      expectedDiagrams: [
        'P-V indicator diagrams for isothermal and adiabatic expansion/compression',
        'Cyclic process P-V loop showing net work done',
      ],
      examFocusTopics: [
        'Derivation of C_p - C_v = R and work done in adiabatic/isothermal processes',
        'Comparison of slopes of isothermal and adiabatic curves',
      ],
    },
  ],
  'Class 11|CBSE/NCERT|Chemistry': [
    {
      id: 'cbse-11-chem-atomic-structure',
      title: 'Structure of Atom',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Thomson, Rutherford, and Bohr atomic models and limitations',
        'Photoelectric effect and dual nature of electromagnetic radiation',
        'de Broglie wavelength and Heisenberg Uncertainty Principle',
        'Quantum mechanical model, quantum numbers (n, l, m_l, m_s), Aufbau, Pauli, and Hund rules',
      ],
      coreFormulasAndDefinitions: [
        'E = h * nu = hc / lambda; KE_max = h*nu - h*nu_0',
        'Bohr radius r_n = 0.529 * n^2 / Z Angstrom; E_n = -13.6 * Z^2 / n^2 eV',
        'de Broglie wavelength: lambda = h / (mv) = h / p',
        'Heisenberg uncertainty: Delta x * Delta p >= h / (4 * pi)',
      ],
      expectedDiagrams: [
        'Hydrogen spectrum line series (Lyman, Balmer, Paschen)',
        'Shapes of s, p, and d atomic orbitals',
      ],
      examFocusTopics: [
        'Electronic configuration of Cr (Z=24) and Cu (Z=29)',
        'Quantum numbers and nodal plane calculations',
      ],
    },
    {
      id: 'cbse-11-chem-chemical-bonding',
      title: 'Chemical Bonding and Molecular Structure',
      unit: 'Inorganic Chemistry',
      keyConcepts: [
        'Kossel-Lewis approach, octet rule, ionic and covalent bonding, lattice enthalpy',
        'VSEPR theory and molecular geometry predictions',
        'Valence Bond Theory (VBT), hybridization (sp, sp2, sp3, sp3d, sp3d2)',
        'Molecular Orbital Theory (MOT), bond order, magnetic behavior, and hydrogen bonding',
      ],
      coreFormulasAndDefinitions: [
        'Formal charge = V - N - B/2',
        'Dipole moment mu = q * d (in Debye)',
        'Bond order = (N_b - N_a) / 2',
      ],
      expectedDiagrams: [
        'VSEPR shapes (NH3, H2O, SF4, ClF3, XeF4)',
        'Molecular Orbital energy level diagram for O2 and N2',
      ],
      examFocusTopics: [
        'Comparing bond angles of CH4, NH3, H2O',
        'Paramagnetism of O2 explained via Molecular Orbital Theory',
      ],
    },
    {
      id: 'cbse-11-chem-equilibrium',
      title: 'Equilibrium',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Law of mass action, equilibrium constants K_c and K_p, reaction quotient Q',
        'Le Chatelier principle (effect of concentration, pressure, temperature, catalyst)',
        'Arrhenius, Bronsted-Lowry, and Lewis concepts of acids and bases',
        'pH scale, buffer solutions, common ion effect, and solubility product K_sp',
      ],
      coreFormulasAndDefinitions: [
        'K_p = K_c * (RT)^(Delta n_g)',
        'Delta G^0 = -RT ln K = -2.303 RT log K',
        'pH = -log[H3O+]; pH + pOH = 14 (at 298 K)',
        'Henderson-Hasselbalch equation: pH = pK_a + log([Salt]/[Acid])',
      ],
      expectedDiagrams: [
        'Concentration vs time graph attaining dynamic equilibrium',
      ],
      examFocusTopics: [
        'Le Chatelier applications to Haber and Contact processes',
        'Solubility product and precipitation condition (Q_sp > K_sp)',
      ],
    },
  ],
  'Class 11|CBSE/NCERT|Mathematics': [
    {
      id: 'cbse-11-math-trigonometric-functions',
      title: 'Trigonometric Functions',
      unit: 'Trigonometry',
      keyConcepts: [
        'Radian and degree measures and arc-length relation',
        'Signs of trigonometric functions in quadrants and domain/range',
        'Sum and difference identities, double and triple angle formulas',
        'Transformation of sums/differences into products and vice versa',
      ],
      coreFormulasAndDefinitions: [
        'l = r * theta (theta in radians); pi rad = 180 deg',
        'sin(A +- B) = sin A cos B +- cos A sin B',
        'cos(A +- B) = cos A cos B -+ sin A sin B',
        'cos 2x = cos^2 x - sin^2 x = 2cos^2 x - 1 = 1 - 2sin^2 x',
      ],
      expectedDiagrams: [
        'Unit circle showing quadrant signs (ASTC rule)',
        'Graphs of sin x, cos x, and tan x',
      ],
      examFocusTopics: [
        'Proofs of compound angle and transformation identities',
        'Values of trigonometric functions at non-standard angles (15 deg, 75 deg)',
      ],
    },
    {
      id: 'cbse-11-math-limits-derivatives',
      title: 'Limits and Derivatives',
      unit: 'Calculus',
      keyConcepts: [
        'Intuitive idea of limit, left-hand limit (LHL) and right-hand limit (RHL)',
        'Algebra of limits, standard polynomial, rational, and trigonometric limits',
        'Derivative as rate of change and slope of tangent (First Principle)',
        'Product rule, quotient rule, and derivatives of standard functions',
      ],
      coreFormulasAndDefinitions: [
        'lim(x->0) (sin x / x) = 1; lim(x->a) (x^n - a^n)/(x - a) = n * a^(n-1)',
        'First principle: f\'(x) = lim(h->0) [f(x+h) - f(x)] / h',
        'Product rule: (uv)\' = u\'v + uv\'; Quotient rule: (u/v)\' = (u\'v - uv\') / v^2',
      ],
      expectedDiagrams: [
        'Secant line approaching tangent line on a curve y = f(x)',
      ],
      examFocusTopics: [
        'Evaluating 0/0 indeterminate forms using rationalization and standard limits',
        'Derivatives of sin x, cos x, tan x from first principles',
      ],
    },
    {
      id: 'cbse-11-math-straight-lines',
      title: 'Straight Lines',
      unit: 'Coordinate Geometry',
      keyConcepts: [
        'Slope of a line, angle between two lines, parallel and perpendicular conditions',
        'Various forms of equation of a line (point-slope, two-point, slope-intercept, intercept, normal)',
        'General equation Ax + By + C = 0 and distance of a point from a line',
        'Distance between two parallel lines',
      ],
      coreFormulasAndDefinitions: [
        'Slope m = (y_2 - y_1)/(x_2 - x_1) = tan theta',
        'Angle between lines: tan theta = |(m_2 - m_1)/(1 + m_1 m_2)|',
        'Perpendicular distance: d = |Ax_1 + By_1 + C| / sqrt(A^2 + B^2)',
      ],
      expectedDiagrams: [
        'Line in normal form showing p and omega on Cartesian axes',
      ],
      examFocusTopics: [
        'Converting general form into intercept and normal forms',
        'Foot of perpendicular and image of a point in a line',
      ],
    },
  ],
  'Class 11|CBSE/NCERT|Biology': [
    {
      id: 'cbse-11-bio-cell-unit-of-life',
      title: 'Cell: The Unit of Life',
      unit: 'Cell Structure and Function',
      keyConcepts: [
        'Cell theory (Schleiden, Schwann, Rudolf Virchow - Omnis cellula-e cellula)',
        'Prokaryotic cell structure (glycocalyx, mesosomes, 70S ribosomes, plasmids)',
        'Eukaryotic cell: Fluid Mosaic Model of plasma membrane (Singer & Nicolson)',
        'Endomembrane system (ER, Golgi apparatus, lysosomes, vacuoles), mitochondria, plastids, nucleus',
      ],
      coreFormulasAndDefinitions: [
        'Fluid Mosaic Model: Quasi-fluid nature of lipid bilayer enables lateral movement of proteins',
        '70S ribosomes (50S + 30S) in prokaryotes vs 80S ribosomes (60S + 40S) in eukaryotes',
      ],
      expectedDiagrams: [
        'Fluid Mosaic Model of plasma membrane',
        'Ultrastructure of Mitochondria and Chloroplast',
        'Types of chromosomes based on centromere position (metacentric to telocentric)',
      ],
      examFocusTopics: [
        'Differences between prokaryotic and eukaryotic cells',
        'Functions of smooth vs rough ER and Golgi cis/trans faces',
      ],
    },
    {
      id: 'cbse-11-bio-photosynthesis',
      title: 'Photosynthesis in Higher Plants',
      unit: 'Plant Physiology',
      keyConcepts: [
        'Chloroplast pigments (Chl a, Chl b, xanthophylls, carotenoids) and absorption spectrum',
        'Light reaction: Photosystems I & II, Z-scheme, cyclic vs non-cyclic photophosphorylation',
        'Chemiosmotic hypothesis for ATP synthesis',
        'Dark reaction: C3 (Calvin cycle), C4 (Hatch-Slack pathway), photorespiration, Blackman Law of Limiting Factors',
      ],
      coreFormulasAndDefinitions: [
        '6 CO2 + 12 H2O -> C6H12O6 + 6 H2O + 6 O2 (in presence of light & chlorophyll)',
        'Calvin Cycle stages: Carboxylation (RuBisCO), Reduction, Regeneration (costs 3 ATP + 2 NADPH per CO2)',
      ],
      expectedDiagrams: [
        'Z-scheme of light reaction',
        'Calvin cycle schematic and Hatch-Slack C4 Kranz anatomy overview',
      ],
      examFocusTopics: [
        'Comparison between C3 and C4 plants (Kranz anatomy, photorespiration)',
        'Chemiosmotic proton gradient across thylakoid membrane',
      ],
    },
  ],
  'Class 11|CBSE/NCERT|English': [
    {
      id: 'cbse-11-eng-portrait-of-a-lady',
      title: 'The Portrait of a Lady (Hornbill)',
      unit: 'Prose',
      keyConcepts: [
        'Character sketch of the grandmother (appearance, spiritual dignity, resilience)',
        'Three phases of the author Khushwant Singh’s relationship with his grandmother',
        'Contrast between village school education and city English school education',
        'Theme of unspoken love, generational change, and silent mourning by sparrows',
      ],
      coreFormulasAndDefinitions: [
        'Key Literary Devices: Simile, Metaphor, Imagery, Irony',
        'Core Vocabulary: Serenity, Seclusion, Bedlam, Monotonous, Dilapidated',
      ],
      expectedDiagrams: [
        'Timeline / mind-map of the three phases (Village -> City -> University)',
      ],
      examFocusTopics: [
        'Turning point in the grandmother-grandson friendship',
        'Significance of the sparrows refusing bread crumbs',
      ],
    },
    {
      id: 'cbse-11-eng-note-making-summarizing',
      title: 'Note-Making and Summarizing (Writing Skills)',
      unit: 'Reading & Writing',
      keyConcepts: [
        'Standard indented format: Title, Main Headings (1, 2, 3), Sub-headings (1.1, 1.2)',
        'Use of recognizable abbreviations and symbols (minimum 4-5) with a Key box',
        'Writing strictly in phrases/keywords (never full sentences in notes)',
        'Concise summary (~50-80 words) in third person based strictly on notes',
      ],
      coreFormulasAndDefinitions: [
        'Note-Making Format: Title -> Numbered Headings -> Sub-headings -> Key to Abbreviations -> Summary',
      ],
      expectedDiagrams: [
        'Layout template box showing indentation and Abbreviations Key table',
      ],
      examFocusTopics: [
        'Choosing an accurate, concise title and avoiding full grammatical sentences in notes',
      ],
    },
  ],

  // ==================== CLASS 12 - CBSE/NCERT ====================
  'Class 12|CBSE/NCERT|Physics': [
    {
      id: 'cbse-12-phy-electrostatics',
      title: 'Electric Charges and Fields',
      unit: 'Electrostatics',
      keyConcepts: [
        'Quantization and conservation of charge, Coulomb Law in scalar and vector form',
        'Superposition principle, electric field intensity and electric field lines',
        'Electric dipole, dipole moment, field on axial and equatorial lines, torque in uniform field',
        'Electric flux and Gauss Law with applications (infinite wire, plane sheet, spherical shell)',
      ],
      coreFormulasAndDefinitions: [
        'Coulomb Law: F = (1 / 4*pi*epsilon_0) * (q_1 * q_2 / r^2)',
        'Dipole axial field: E_axial = (1 / 4*pi*epsilon_0) * (2p / r^3); Equatorial: E_eq = p / (4*pi*epsilon_0 * r^3)',
        'Torque on dipole: tau = p x E = pE sin(theta)',
        'Gauss Law: Phi_E = integral(E · dA) = q_enclosed / epsilon_0',
      ],
      expectedDiagrams: [
        'Electric field lines for positive/negative point charge and dipole',
        'Gaussian surfaces for infinite charged wire, sheet, and spherical shell',
      ],
      examFocusTopics: [
        'Derivations of E_axial, E_equatorial, and Gauss Law applications',
        'Properties of electric field lines and torque on dipole',
      ],
    },
    {
      id: 'cbse-12-phy-current-electricity',
      title: 'Current Electricity',
      unit: 'Current Electricity',
      keyConcepts: [
        'Electric current, drift velocity, mobility, and Ohm Law in microscopic form',
        'Temperature dependence of resistivity for metals, alloys, and semiconductors',
        'EMF, terminal potential difference, internal resistance, and grouping of cells',
        'Kirchhoff Junction Rule (KCL) and Loop Rule (KVL), Wheatstone Bridge',
      ],
      coreFormulasAndDefinitions: [
        'Drift velocity v_d = -(eE * tau) / m; Current I = n e A v_d',
        'Microscopic Ohm Law: J = sigma * E; Resistivity rho = m / (n e^2 tau)',
        'Terminal voltage: V = E - Ir (discharging); V = E + Ir (charging)',
        'Balanced Wheatstone Bridge: P / Q = R / S',
      ],
      expectedDiagrams: [
        'Wheatstone bridge circuit diagram with galvanometer',
        'Resistivity vs temperature graphs for copper, nichrome, and silicon',
      ],
      examFocusTopics: [
        'Derivation of I = n e A v_d and resistivity relation',
        'Kirchhoff loop numericals and Wheatstone bridge balance condition',
      ],
    },
    {
      id: 'cbse-12-phy-ray-optics',
      title: 'Ray Optics and Optical Instruments',
      unit: 'Optics',
      keyConcepts: [
        'Reflection at spherical mirrors, mirror formula, linear magnification',
        'Refraction, Snell Law, Total Internal Reflection (TIR) and optical fibers',
        'Refraction at spherical surfaces, Lens Maker Formula, power and combination of lenses',
        'Refraction through a prism, compound microscope, and astronomical telescope',
      ],
      coreFormulasAndDefinitions: [
        'Mirror formula: 1/f = 1/v + 1/u; Thin lens formula: 1/f = 1/v - 1/u',
        'Lens Maker Formula: 1/f = (n_21 - 1)(1/R_1 - 1/R_2)',
        'Prism formula: n = sin((A + delta_m)/2) / sin(A/2)',
        'Critical angle: sin(i_c) = 1 / n_21',
      ],
      expectedDiagrams: [
        'Ray diagrams for refraction through prism and minimum deviation',
        'Compound microscope and astronomical telescope ray diagrams',
      ],
      examFocusTopics: [
        'Derivations of Lens Maker formula and Prism refractive index formula',
        'Magnifying power of microscope and telescope (normal adjustment vs D)',
      ],
    },
  ],
  'Class 12|CBSE/NCERT|Chemistry': [
    {
      id: 'cbse-12-chem-solutions',
      title: 'Solutions',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Concentration terms (Molarity, Molality, Mole fraction, ppm)',
        'Henry Law and applications; Raoult Law for volatile and non-volatile solutes',
        'Ideal vs non-ideal solutions (positive and negative deviations), azeotropes',
        'Colligative properties (RLVP, elevation in BP, depression in FP, osmotic pressure) and van\'t Hoff factor',
      ],
      coreFormulasAndDefinitions: [
        'Henry Law: p = K_H * x',
        'Raoult Law: P_total = P_A^0 x_A + P_B^0 x_B',
        'Delta T_b = i * K_b * m; Delta T_f = i * K_f * m',
        'Osmotic pressure: pi = i * C * R * T',
      ],
      expectedDiagrams: [
        'Vapor pressure vs mole fraction plots for ideal, positive, and negative deviations',
      ],
      examFocusTopics: [
        'Abnormal molar mass and van\'t Hoff factor (i) numericals',
        'Examples and differences between positive and negative deviation from Raoult Law',
      ],
    },
    {
      id: 'cbse-12-chem-electrochemistry',
      title: 'Electrochemistry',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Galvanic cells, standard electrode potential, Nernst equation and equilibrium constant',
        'Conductance, conductivity (kappa), molar conductivity (Lambda_m), variation with dilution',
        'Kohlrausch Law of independent migration of ions',
        'Faraday Laws of electrolysis, batteries (lead storage, fuel cell), and corrosion',
      ],
      coreFormulasAndDefinitions: [
        'Nernst equation (298 K): E_cell = E^0_cell - (0.0591 / n) log Q',
        'Delta G^0 = -n F E^0_cell',
        'Molar conductivity: Lambda_m = (kappa * 1000) / M',
        'Faraday First Law: m = Z * I * t',
      ],
      expectedDiagrams: [
        'Daniell cell schematic with salt bridge and electron/ion flow',
        'Lambda_m vs sqrt(c) plot for strong and weak electrolytes',
      ],
      examFocusTopics: [
        'Nernst equation and Gibbs energy numericals',
        'Kohlrausch law applications for weak electrolytes',
      ],
    },
    {
      id: 'cbse-12-chem-aldehydes-ketones',
      title: 'Aldehydes, Ketones and Carboxylic Acids',
      unit: 'Organic Chemistry',
      keyConcepts: [
        'Preparation methods (Rosenmund, Stephen, Etard, Gattermann-Koch, Friedel-Crafts)',
        'Nucleophilic addition reactions (HCN, NaHSO3, Grignard, alcohols, ammonia derivatives)',
        'Aldol condensation, Cross-aldol, and Cannizzaro reaction',
        'Tollens, Fehling, and Iodoform distinction tests; acidity of carboxylic acids',
      ],
      coreFormulasAndDefinitions: [
        'Aldol condensation: aldehydes/ketones with alpha-H + dil. NaOH -> beta-hydroxy aldehyde/ketone',
        'Cannizzaro reaction: aldehydes without alpha-H + conc. NaOH -> alcohol + carboxylate salt',
        'Acidity order: electron-withdrawing groups (-NO2, -Cl) increase acidity of carboxylic acids',
      ],
      expectedDiagrams: [
        'Nucleophilic addition mechanism to polarized carbonyl (>C=O) group',
      ],
      examFocusTopics: [
        'Named reactions (Aldol, Cannizzaro, Clemmensen, Wolff-Kishner, HVZ)',
        'Chemical distinction tests between aldehydes, ketones, and carboxylic acids',
      ],
    },
  ],
  'Class 12|CBSE/NCERT|Mathematics': [
    {
      id: 'cbse-12-math-matrices-determinants',
      title: 'Matrices and Determinants',
      unit: 'Algebra',
      keyConcepts: [
        'Types of matrices, matrix addition, multiplication, and transpose',
        'Symmetric and skew-symmetric matrices (decomposition A = P + Q)',
        'Determinant expansion, minors, cofactors, adjoint, and inverse of a matrix',
        'Solving system of linear equations using matrix inversion (AX = B)',
      ],
      coreFormulasAndDefinitions: [
        'Symmetric: A\' = A; Skew-symmetric: A\' = -A',
        'A * adj(A) = adj(A) * A = |A| I',
        'A^(-1) = adj(A) / |A| (when |A| != 0)',
        '|adj(A)| = |A|^(n-1) for n x n matrix',
      ],
      expectedDiagrams: [
        'Consistent vs inconsistent system decision flowchart (|A| != 0 vs |A| = 0)',
      ],
      examFocusTopics: [
        'Solving 3-variable linear equations via matrix method',
        'Expressing a square matrix as sum of symmetric and skew-symmetric matrices',
      ],
    },
    {
      id: 'cbse-12-math-integrals',
      title: 'Integrals',
      unit: 'Calculus',
      keyConcepts: [
        'Integration as inverse process of differentiation; standard integrals',
        'Methods: substitution, trigonometric identities, partial fractions, integration by parts (ILATE)',
        'Special integrals (dx/(x^2 +- a^2), sqrt(a^2 - x^2), etc.)',
        'Definite integrals, Fundamental Theorem of Calculus, and properties of definite integrals',
      ],
      coreFormulasAndDefinitions: [
        'Integration by parts: integral(u v dx) = u integral(v dx) - integral(u\' * integral(v dx) dx)',
        'King property: integral_a^b f(x) dx = integral_a^b f(a + b - x) dx',
        'Even/odd property: integral_-a^a f(x) dx = 2 integral_0^a f(x) dx (even) or 0 (odd)',
      ],
      expectedDiagrams: [
        'Area interpretation of definite integral under curve y = f(x) from a to b',
      ],
      examFocusTopics: [
        'Definite integral proofs using King property and periodicity',
        'Partial fraction decomposition for rational functions',
      ],
    },
    {
      id: 'cbse-12-math-differential-equations',
      title: 'Differential Equations',
      unit: 'Calculus',
      keyConcepts: [
        'Order and degree of a differential equation',
        'General vs particular solutions',
        'Variable separable method and homogeneous differential equations',
        'Linear differential equations of form dy/dx + Py = Q',
      ],
      coreFormulasAndDefinitions: [
        'Integrating Factor (IF) for dy/dx + Py = Q: IF = e^(integral P dx)',
        'Solution: y * (IF) = integral(Q * IF dx) + C',
      ],
      expectedDiagrams: [
        'Family of curves representing general solution vs single curve for particular solution',
      ],
      examFocusTopics: [
        'Identifying order/degree cleanly',
        'Homogeneous (y = vx) and Linear Differential Equation problems',
      ],
    },
  ],
  'Class 12|CBSE/NCERT|Biology': [
    {
      id: 'cbse-12-bio-molecular-basis-inheritance',
      title: 'Molecular Basis of Inheritance',
      unit: 'Genetics and Evolution',
      keyConcepts: [
        'DNA structure (Watson & Crick), packaging (nucleosome), Griffith/Avery/Hershey-Chase experiments',
        'Semiconservative DNA replication (Meselson-Stahl, enzymes involved)',
        'Transcription unit, mRNA processing (splicing, capping, tailing), genetic code features',
        'Translation, Lac Operon regulation, and Human Genome Project / DNA fingerprinting',
      ],
      coreFormulasAndDefinitions: [
        'Chargaff Rule: [A] = [T] and [G] = [C]; (A+G)/(T+C) = 1',
        'Central Dogma: DNA -> (Transcription) -> mRNA -> (Translation) -> Protein',
        'Lac Operon genes: i (repressor), z (beta-galactosidase), y (permease), a (transacetylase)',
      ],
      expectedDiagrams: [
        'Replication fork showing leading and lagging strands (5\'->3\' and 3\'->5\')',
        'Transcription unit and Lac Operon (switch off / switch on)',
      ],
      examFocusTopics: [
        'Hershey-Chase and Meselson-Stahl experimental proofs',
        'Lac Operon regulation in absence vs presence of lactose',
      ],
    },
    {
      id: 'cbse-12-bio-biotechnology-principles',
      title: 'Biotechnology: Principles and Processes',
      unit: 'Biotechnology',
      keyConcepts: [
        'Tools of recombinant DNA technology: restriction enzymes, cloning vectors (pBR322), competent host',
        'Gel electrophoresis (separation by size under electric field)',
        'Polymerase Chain Reaction (PCR): Denaturation, Annealing, Extension (Taq polymerase)',
        'Bioreactors (simple stirred-tank & sparged) and downstream processing',
      ],
      coreFormulasAndDefinitions: [
        'Restriction endonucleases cut at specific palindromic recognition sequences (e.g., EcoRI: 5\'-GAATTC-3\')',
        'PCR amplification yields 2^n copies after n thermal cycles',
      ],
      expectedDiagrams: [
        'Cloning vector pBR322 with ori, rop, amp^R, tet^R, and restriction sites',
        'Three steps of PCR cycle',
      ],
      examFocusTopics: [
        'Insertional inactivation / blue-white screening and selectable markers',
        'PCR steps and role of thermostable Taq polymerase',
      ],
    },
  ],
  'Class 12|CBSE/NCERT|English': [
    {
      id: 'cbse-12-eng-the-last-lesson',
      title: 'The Last Lesson (Flamingo)',
      unit: 'Prose',
      keyConcepts: [
        'Historical backdrop: Franco-Prussian War, Alsace and Lorraine annexed by Prussia',
        'Order from Berlin mandating German instead of French in schools',
        'M. Hamel\'s transformation, village elders sitting on back benches, and linguistic chauvinism',
        'Theme of procrastination ("We\'ve all a great deal of time") and preserving one\'s mother tongue',
      ],
      coreFormulasAndDefinitions: [
        'Key Quote: "When a people are enslaved, as long as they hold fast to their language it is as if they had the key to their prison."',
        'Literary Devices: Symbolism ("Vive La France!"), Irony, First-person narration',
      ],
      expectedDiagrams: [
        'Character contrast map: Franz (before vs after) and M. Hamel',
      ],
      examFocusTopics: [
        'Why M. Hamel wore his special Sunday clothes and blamed parents & himself',
        'Significance of the bulletin board and "Vive La France!"',
      ],
    },
    {
      id: 'cbse-12-eng-my-mother-at-sixty-six',
      title: 'My Mother at Sixty-Six (Flamingo Poetry)',
      unit: 'Poetry',
      keyConcepts: [
        'Poet Kamala Das noticing her aging mother dozing beside her in the car',
        'Contrast between the mother\'s pale, corpse-like face and "young trees sprinting" & "merry children spilling"',
        'Theme of filial love, fear of separation, and forced parting smile',
      ],
      coreFormulasAndDefinitions: [
        'Simile: "ashen like that of a corpse", "wan, pale as a late winter\'s moon"',
        'Personification & Metaphor: "young trees sprinting", "merry children spilling"',
        'Repetition: "smile and smile and smile..."',
      ],
      expectedDiagrams: [
        'Contrast chart: Inside the car (aging/decay) vs Outside the car (youth/energy)',
      ],
      examFocusTopics: [
        'Poetic devices (Simile, Imagery, Repetition) and significance of the parting smile',
      ],
    },
  ],

  // ==================== CLASS 11 - MAHARASHTRA STATE BOARD ====================
  'Class 11|Maharashtra State Board|Physics': [
    {
      id: 'msb-11-phy-units-measurements',
      title: 'Units and Measurements',
      unit: 'Physical World & Measurement',
      keyConcepts: [
        'SI system of 7 fundamental units and 2 supplementary units (radian, steradian)',
        'Measurement of large distances (Parallax method) and mass/time',
        'Dimensions, dimensional formulas, and applications of dimensional analysis',
        'Errors in measurement (absolute, relative, percentage error) and significant figures',
      ],
      coreFormulasAndDefinitions: [
        'Parallax: D = b / theta (theta in radians)',
        'Percentage error in Z = A^a B^b / C^c: %dZ = a(%dA) + b(%dB) + c(%dC)',
        'Principle of Homogeneity: Dimensions of every term in a valid physical equation are identical',
      ],
      expectedDiagrams: [
        'Parallax method triangle showing baseline b and parallax angle theta',
      ],
      examFocusTopics: [
        'Checking dimensional correctness and deriving relations between physical quantities',
        'Rules for rounding off and counting significant figures',
      ],
    },
    {
      id: 'msb-11-phy-gravitation',
      title: 'Gravitation',
      unit: 'Mechanics',
      keyConcepts: [
        'Kepler three laws of planetary motion (orbits, areas, periods)',
        'Newton Universal Law of Gravitation and gravitational constant G',
        'Variation of acceleration due to gravity g with altitude, depth, and latitude',
        'Gravitational potential energy, escape velocity, and orbital/geostationary satellites',
      ],
      coreFormulasAndDefinitions: [
        'F = G M m / r^2; g = G M / R^2',
        'Variation with altitude: g_h = g * (R / (R+h))^2; Depth: g_d = g(1 - d/R)',
        'Escape velocity: v_e = sqrt(2GM / R) = sqrt(2gR)',
        'Orbital velocity: v_c = sqrt(GM / r); Kepler 3rd Law: T^2 proportional to r^3',
      ],
      expectedDiagrams: [
        'Elliptical orbit illustrating Kepler First and Second Laws',
        'Graph of variation of g from Earth center (r=0) to infinity',
      ],
      examFocusTopics: [
        'Derivations of g_h, g_d, critical orbital velocity, and escape velocity',
        'Binding energy of a satellite',
      ],
    },
  ],
  'Class 11|Maharashtra State Board|Chemistry': [
    {
      id: 'msb-11-chem-basic-concepts',
      title: 'Some Basic Concepts of Chemistry',
      unit: 'Physical & General Chemistry',
      keyConcepts: [
        'Classification of matter, SI units, precision vs accuracy',
        'Laws of chemical combination (Conservation of mass, Definite, Multiple, Gay-Lussac, Avogadro)',
        'Dalton atomic theory, atomic/molecular mass, and Mole Concept',
        'Molar volume of gas at STP (22.4 L), percentage composition, and limiting reagent',
      ],
      coreFormulasAndDefinitions: [
        'Number of moles n = Mass / Molar Mass = N / N_A = V_STP / 22.4 L',
        'Avogadro Number N_A = 6.022 * 10^23 mol^(-1)',
        'Kelvin relation: K = deg C + 273.15',
      ],
      expectedDiagrams: [
        'Mole conversion triangle linking mass, moles, particles, and volume at STP',
      ],
      examFocusTopics: [
        'Mole concept numericals and Gay-Lussac Law of gaseous volumes',
      ],
    },
    {
      id: 'msb-11-chem-redox-reactions',
      title: 'Redox Reactions',
      unit: 'Inorganic & Physical Chemistry',
      keyConcepts: [
        'Classical and electronic concepts of oxidation and reduction',
        'Rules for assigning oxidation numbers and Stock notation',
        'Balancing redox equations by Oxidation Number method and Ion-Electron (Half-Reaction) method',
        'Redox reactions as basis for electrode processes and Daniell cell',
      ],
      coreFormulasAndDefinitions: [
        'OIL RIG: Oxidation Is Loss of electrons, Reduction Is Gain of electrons',
        'Oxidizing agent gets reduced; Reducing agent gets oxidized',
      ],
      expectedDiagrams: [
        'Electrochemical cell diagram showing anode oxidation and cathode reduction',
      ],
      examFocusTopics: [
        'Step-by-step balancing of redox equations in acidic and basic media',
        'Finding oxidation states of central atoms (Cr in K2Cr2O7, Mn in KMnO4)',
      ],
    },
  ],
  'Class 11|Maharashtra State Board|Mathematics': [
    {
      id: 'msb-11-math-complex-numbers',
      title: 'Complex Numbers',
      unit: 'Algebra (Paper I / II)',
      keyConcepts: [
        'Imaginary unit i = sqrt(-1), algebra of complex numbers z = a + ib',
        'Conjugate, modulus, argument, and Argand diagram representation',
        'Square root of a complex number and cube roots of unity (1, omega, omega^2)',
        'Polar and exponential forms of complex numbers',
      ],
      coreFormulasAndDefinitions: [
        'Modulus |z| = sqrt(a^2 + b^2); z * z_bar = a^2 + b^2',
        '1 + omega + omega^2 = 0 and omega^3 = 1',
        'Polar form: z = r(cos theta + i sin theta)',
      ],
      expectedDiagrams: [
        'Argand plane showing point P(a, b), modulus r, and argument theta',
      ],
      examFocusTopics: [
        'Properties of cube roots of unity and finding square root of a + ib',
      ],
    },
    {
      id: 'msb-11-math-permutations-combinations',
      title: 'Permutations and Combinations',
      unit: 'Algebra',
      keyConcepts: [
        'Fundamental principles of addition and multiplication',
        'Factorial notation, permutations (nPr), permutations with repetition and circular permutations',
        'Combinations (nCr) and properties like nCr = nC(n-r) and Pascal identity',
      ],
      coreFormulasAndDefinitions: [
        'nPr = n! / (n - r)!; Circular permutations = (n - 1)!',
        'nCr = n! / [r! (n - r)!]',
        'nCr + nC(r-1) = (n+1)Cr',
      ],
      expectedDiagrams: [
        'Decision tree diagram illustrating multiplication principle',
      ],
      examFocusTopics: [
        'Word formation problems with/without repetition and committee selection problems',
      ],
    },
  ],
  'Class 11|Maharashtra State Board|Biology': [
    {
      id: 'msb-11-bio-biomolecules',
      title: 'Biomolecules',
      unit: 'Cell Biology & Biochemistry',
      keyConcepts: [
        'Carbohydrates (monosaccharides, disaccharides, polysaccharides - starch, glycogen, cellulose)',
        'Proteins (amino acids, peptide bond, primary to quaternary structures)',
        'Lipids (simple, compound, derived) and Nucleic Acids (DNA & RNA nucleotides)',
        'Enzymes: lock-and-key / induced fit models, factors affecting enzyme activity',
      ],
      coreFormulasAndDefinitions: [
        'General carbohydrate formula: C_x(H2O)_y',
        'Nucleotide = Pentose sugar + Nitrogenous base + Phosphate group',
      ],
      expectedDiagrams: [
        'Peptide bond formation and DNA double helix base-pairing (A=T, G≡C)',
        'Graphs of enzyme activity vs temperature, pH, and substrate concentration',
      ],
      examFocusTopics: [
        'Classification of enzymes and mechanism of enzyme action',
        'Structural differences between DNA and RNA',
      ],
    },
    {
      id: 'msb-11-bio-respiration-energy-transfer',
      title: 'Respiration and Energy Transfer',
      unit: 'Plant & Human Physiology',
      keyConcepts: [
        'Aerobic vs anaerobic respiration and Respiratory Quotient (RQ)',
        'Glycolysis (EMP pathway in cytoplasm) — 10 steps and net ATP yield',
        'Link reaction (pyruvate to acetyl-CoA) and Krebs Cycle (TCA cycle in mitochondrial matrix)',
        'Electron Transport System (ETS) and oxidative phosphorylation',
      ],
      coreFormulasAndDefinitions: [
        'C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + 38 ATP (theoretical aerobic yield)',
        'RQ = Volume of CO2 evolved / Volume of O2 consumed',
      ],
      expectedDiagrams: [
        'Flowchart of Glycolysis and Krebs Cycle showing NADH/FADH2/ATP steps',
      ],
      examFocusTopics: [
        'ATP balance sheet across Glycolysis, Link Reaction, Krebs Cycle, and ETS',
      ],
    },
  ],
  'Class 11|Maharashtra State Board|English': [
    {
      id: 'msb-11-eng-being-neighborly',
      title: 'Being Neighborly (Yuvakbharati)',
      unit: 'Prose (Section One)',
      keyConcepts: [
        'Excerpt from Louisa May Alcott’s Little Women featuring Jo March and Laurie',
        'Themes of empathy, overcoming loneliness, breaking social barriers, and friendship',
        'Character contrast between spirited Jo and shy, isolated Laurie',
      ],
      coreFormulasAndDefinitions: [
        'Key Vocabulary: Bashful, Hospitable, Solitary, Vivacious',
      ],
      expectedDiagrams: [
        'Character trait comparison chart (Jo March vs Theodore Laurence)',
      ],
      examFocusTopics: [
        'How Jo cheered up Laurie and warmed up the Laurence household',
      ],
    },
    {
      id: 'msb-11-eng-expansion-of-ideas',
      title: 'Expansion of Ideas & Blog Writing',
      unit: 'Writing Skills',
      keyConcepts: [
        'Expansion of proverbs/maxims: Introductory topic sentence, body elaboration with examples, concluding takeaway',
        'Blog format: Catchy title, header/introductory hook, structured body paragraphs, conclusion/CTA',
      ],
      coreFormulasAndDefinitions: [
        'Structure: Title -> Introduction (Interpret proverb) -> Core Paragraph(s) with real-life examples -> Conclusion',
      ],
      expectedDiagrams: [
        'Blog wireframe layout (Header, Title, Body Sections, Footer)',
      ],
      examFocusTopics: [
        'Cohesive paragraph transitions and staying strictly within HSC word-limit guidelines',
      ],
    },
  ],

  // ==================== CLASS 12 - MAHARASHTRA STATE BOARD ====================
  'Class 12|Maharashtra State Board|Physics': [
    {
      id: 'msb-12-phy-rotational-dynamics',
      title: 'Rotational Dynamics',
      unit: 'Mechanics',
      keyConcepts: [
        'Uniform Circular Motion (UCM) vs non-uniform circular motion; centripetal and centrifugal forces',
        'Vehicle on horizontal curved road, well of death, and banked road (with & without friction)',
        'Conical pendulum, vertical circular motion (tension & speed at top, mid, bottom)',
        'Moment of Inertia, radius of gyration, Parallel and Perpendicular Axes Theorems, rolling motion',
      ],
      coreFormulasAndDefinitions: [
        'Centripetal force F = mv^2/r = m r omega^2',
        'Vertical circular motion: v_top = sqrt(rg), v_bottom = sqrt(5rg), T_bottom - T_top = 6mg',
        'Parallel Axes Theorem: I_O = I_C + M h^2; Perpendicular Axes: I_z = I_x + I_y',
        'Rolling kinetic energy: K = (1/2)mv^2 (1 + K^2 / R^2); Conservation of angular momentum: L = I * omega = const',
      ],
      expectedDiagrams: [
        'Vehicle on banked road resolving N cos(theta) and N sin(theta)',
        'Vertical circular motion showing forces at highest, lowest, and horizontal positions',
      ],
      examFocusTopics: [
        'Derivations of Parallel/Perpendicular axes theorems and vertical circular motion speeds',
        'Rolling acceleration down an inclined plane: a = g sin(theta) / (1 + K^2/R^2)',
      ],
    },
    {
      id: 'msb-12-phy-electromagnetic-induction',
      title: 'Electromagnetic Induction',
      unit: 'Electromagnetism',
      keyConcepts: [
        'Faraday Laws of electromagnetic induction and Lenz Law (conservation of energy)',
        'Motional EMF (translating conductor and rotating bar in magnetic field)',
        'Eddy currents, Self-inductance (L), Mutual inductance (M), and energy stored in magnetic field',
        'Transformer principle, turns ratio, step-up/step-down, and AC generator',
      ],
      coreFormulasAndDefinitions: [
        'Faraday-Lenz Law: e = -dPhi_B / dt = -N (dPhi_B / dt)',
        'Motional EMF: e = B l v; Rotating rod: e = (1/2) B omega l^2',
        'Self inductance: e = -L (dI/dt); Energy stored U = (1/2) L I^2',
        'Transformer equation: e_s / e_p = N_s / N_p = I_p / I_s',
      ],
      expectedDiagrams: [
        'AC generator coil rotating in uniform magnetic field',
        'Step-up / Step-down transformer laminated soft-iron core diagram',
      ],
      examFocusTopics: [
        'Lenz law explained via energy conservation',
        'Principle, construction, and energy losses in a transformer',
      ],
    },
    {
      id: 'msb-12-phy-wave-optics',
      title: 'Wave Optics',
      unit: 'Optics',
      keyConcepts: [
        'Huygens Principle, wavelets, wavefronts (spherical, plane, cylindrical)',
        'Refraction and reflection of a plane wavefront using Huygens construction',
        'Interference of light, Young Double Slit Experiment (YDSE), conditions for steady interference',
        'Diffraction at a single slit, resolving power, and Polarization (Brewster Law, Malus Law)',
      ],
      coreFormulasAndDefinitions: [
        'Path difference for constructive: Delta x = n lambda; Destructive: (2n - 1) lambda / 2',
        'Fringe width: beta = lambda D / d',
        'Brewster Law: n = tan(theta_B); Malus Law: I = I_0 cos^2(theta)',
      ],
      expectedDiagrams: [
        'Huygens construction for refraction of plane wavefront at plane boundary',
        'Young Double Slit Experiment geometry and intensity distribution graph',
      ],
      examFocusTopics: [
        'Huygens proof of Snell Law and Law of Reflection',
        'Derivation of fringe width beta = lambda D / d in YDSE',
      ],
    },
  ],
  'Class 12|Maharashtra State Board|Chemistry': [
    {
      id: 'msb-12-chem-solid-state',
      title: 'Solid State',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Crystalline vs amorphous solids; isomorphism and polymorphism',
        'Classification of crystalline solids (ionic, covalent network, molecular, metallic)',
        'Unit cell types (SC, BCC, FCC), coordination number, packing efficiency',
        'Crystal defects (Schottky, Frenkel, impurity, non-stoichiometric) and electrical/magnetic properties',
      ],
      coreFormulasAndDefinitions: [
        'Density of unit cell: rho = (z * M) / (a^3 * N_A)',
        'Packing efficiency: SC = 52.36%, BCC = 68%, FCC/CCP = 74%',
        'Number of atoms per unit cell (z): SC = 1, BCC = 2, FCC = 4',
      ],
      expectedDiagrams: [
        'Unit cells (SC, BCC, FCC) and Schottky vs Frenkel defect lattices',
      ],
      examFocusTopics: [
        'Derivation of packing efficiency for SC, BCC, and FCC',
        'Distinction between Schottky and Frenkel defects + unit cell density numericals',
      ],
    },
    {
      id: 'msb-12-chem-chemical-kinetics',
      title: 'Chemical Kinetics',
      unit: 'Physical Chemistry',
      keyConcepts: [
        'Average vs instantaneous rate of reaction, rate law, order, and molecularity',
        'Integrated rate equations for zero-order and first-order reactions, half-life period',
        'Pseudo-first-order reactions and Collision Theory',
        'Arrhenius equation and effect of catalyst on activation energy (E_a)',
      ],
      coreFormulasAndDefinitions: [
        'Zero-order: k = ([A]_0 - [A]_t) / t; t_1/2 = [A]_0 / (2k)',
        'First-order: k = (2.303 / t) log([A]_0 / [A]_t); t_1/2 = 0.693 / k',
        'Arrhenius equation: k = A e^(-E_a / RT); log(k_2 / k_1) = (E_a / 2.303 R) * [(T_2 - T_1)/(T_1 T_2)]',
      ],
      expectedDiagrams: [
        'Potential energy profile showing activation energy with and without catalyst',
        'Zero-order and First-order concentration vs time plots',
      ],
      examFocusTopics: [
        'Derivations of integrated rate law & half-life for zero and first order',
        'Distinction between order and molecularity of a reaction',
      ],
    },
    {
      id: 'msb-12-chem-coordination-compounds',
      title: 'Coordination Compounds',
      unit: 'Inorganic Chemistry',
      keyConcepts: [
        'Double salts vs coordination complexes, Werner Theory (primary & secondary valency)',
        'Ligands classification (monodentate, bidentate, ambidentate, chelate), EAN rule',
        'IUPAC nomenclature and isomerism (structural & stereoisomerism)',
        'Valence Bond Theory (inner vs outer orbital complexes) and Crystal Field Theory (CFT)',
      ],
      coreFormulasAndDefinitions: [
        'Effective Atomic Number: EAN = Z - X + Y (X = oxidation state, Y = 2 * coordination number)',
        'Magnetic moment (spin-only): mu = sqrt(n(n + 2)) BM',
      ],
      expectedDiagrams: [
        'Crystal field splitting of d-orbitals in octahedral and tetrahedral fields',
        'Geometrical (cis/trans) and optical isomers of [Co(en)3]3+',
      ],
      examFocusTopics: [
        'IUPAC naming, EAN calculations, and VBT hybridization of [Fe(CN)6]3-, [Ni(CO)4], [CoF6]3-',
      ],
    },
  ],
  'Class 12|Maharashtra State Board|Mathematics': [
    {
      id: 'msb-12-math-mathematical-logic',
      title: 'Mathematical Logic',
      unit: 'Mathematics Paper I',
      keyConcepts: [
        'Statements, truth values, logical connectives (AND, OR, NOT, implication, biconditional)',
        'Truth tables, tautology, contradiction, and contingency',
        'Quantifiers (for all, there exists), duality, and negation of compound statements',
        'Converse, inverse, contrapositive, and switching circuits applications',
      ],
      coreFormulasAndDefinitions: [
        'Conditional p -> q === ~p v q; Contrapositive: ~q -> ~p',
        'De Morgan Laws: ~(p ^ q) === ~p v ~q; ~(p v q) === ~p ^ ~q',
        'Negation of implication: ~(p -> q) === p ^ ~q',
      ],
      expectedDiagrams: [
        'Series (AND) and Parallel (OR) electrical switching circuits',
      ],
      examFocusTopics: [
        'Simplifying switching circuits using laws of logic',
        'Writing converse, inverse, contrapositive, and verifying tautologies without truth tables',
      ],
    },
    {
      id: 'msb-12-math-differentiation',
      title: 'Differentiation',
      unit: 'Mathematics Paper II',
      keyConcepts: [
        'Derivatives of composite functions (Chain Rule) and inverse functions',
        'Derivatives of inverse trigonometric functions and logarithmic differentiation',
        'Implicit differentiation, parametric functions, and higher-order derivatives',
      ],
      coreFormulasAndDefinitions: [
        'Chain rule: dy/dx = (dy/du) * (du/dx)',
        'Inverse derivative: dx/dy = 1 / (dy/dx), provided dy/dx != 0',
        'Parametric: dy/dx = (dy/dt) / (dx/dt)',
      ],
      expectedDiagrams: [
        'Inverse function tangent slope reciprocity diagram',
      ],
      examFocusTopics: [
        'Proof of theorem on derivative of composite and inverse functions',
        'Logarithmic differentiation of u(x)^v(x)',
      ],
    },
    {
      id: 'msb-12-math-definite-integration',
      title: 'Definite Integration & Applications',
      unit: 'Mathematics Paper II',
      keyConcepts: [
        'Definite integral as limit of a sum and Fundamental Theorem of Calculus',
        'Properties of definite integrals (symmetry, splitting interval, even/odd)',
        'Area under a curve and area bounded between two curves',
      ],
      coreFormulasAndDefinitions: [
        'Area bounded by y = f(x), x-axis, x=a, x=b: A = integral_a^b |f(x)| dx',
        'Property: integral_0^a f(x) dx = integral_0^a f(a - x) dx',
      ],
      expectedDiagrams: [
        'Shaded bounded region between two intersecting curves (parabola and line)',
      ],
      examFocusTopics: [
        'Proving standard definite integral properties and finding area between two parabolas/lines',
      ],
    },
  ],
  'Class 12|Maharashtra State Board|Biology': [
    {
      id: 'msb-12-bio-reproduction-lower-higher-plants',
      title: 'Reproduction in Lower and Higher Plants',
      unit: 'Reproduction',
      keyConcepts: [
        'Asexual reproduction (fragmentation, budding, spore formation, vegetative propagation)',
        'Structure of anther, microsporogenesis, pollen grain, and male gametophyte',
        'Structure of anatropous ovule, megasporogenesis, 7-celled 8-nucleate embryo sac',
        'Pollination types, outbreeding devices, double fertilization, endosperm, and apomixis',
      ],
      coreFormulasAndDefinitions: [
        'Double fertilization = Syngamy (n + n -> 2n zygote) + Triple fusion (n + 2n -> 3n PEN)',
      ],
      expectedDiagrams: [
        'T.S. of mature anther and Anatropous ovule',
        '7-celled 8-nucleate female gametophyte (embryo sac)',
      ],
      examFocusTopics: [
        'Double fertilization significance and labelled diagram of anatropous ovule',
        'Wind, water, and insect pollination adaptations',
      ],
    },
    {
      id: 'msb-12-bio-respiration-circulation',
      title: 'Respiration and Circulation',
      unit: 'Physiology',
      keyConcepts: [
        'Human respiratory system, mechanism of breathing, lung volumes & capacities',
        'Transport of O2 (oxyhemoglobin curve) and CO2 (bicarbonate, Bohr/Haldane effect)',
        'Human heart structure, conducting system (SA node, AV node, Bundle of His, Purkinje fibers)',
        'Cardiac cycle, blood pressure, ECG (P, QRS, T waves), and lymphatic system',
      ],
      coreFormulasAndDefinitions: [
        'Cardiac Output = Stroke Volume (~70 mL) * Heart Rate (~72 bpm) = ~5 L/min',
        'Normal Blood Pressure = 120/80 mmHg (Systolic/Diastolic)',
      ],
      expectedDiagrams: [
        'Internal structure of human heart showing valves and conducting system',
        'Normal Electrocardiogram (ECG) showing P wave, QRS complex, and T wave',
      ],
      examFocusTopics: [
        'Working mechanism of human heart / cardiac cycle and ECG wave interpretation',
      ],
    },
  ],
  'Class 12|Maharashtra State Board|English': [
    {
      id: 'msb-12-eng-astrologers-day',
      title: "An Astrologer's Day (Yuvakbharati)",
      unit: 'Prose (Section One)',
      keyConcepts: [
        'R.K. Narayan’s characterization of the street astrologer, setting, and sharp observational wit',
        'Encounter with Guru Nayak at dusk and dramatic twist of past identity',
        'Themes of fate vs survival, guilt, irony, and psychological insight',
      ],
      coreFormulasAndDefinitions: [
        'Literary Devices: Situational Irony, Vivid Imagery, Foreshadowing',
      ],
      expectedDiagrams: [
        'Plot arc diagram: Exposition -> Rising Action (Guru Nayak) -> Climax (Recognition) -> Resolution',
      ],
      examFocusTopics: [
        'How the astrologer outwitted Guru Nayak and relieved himself of a lifelong burden',
      ],
    },
    {
      id: 'msb-12-eng-appreciation-of-poem',
      title: 'Poetic Appreciation & Summary Writing',
      unit: 'Poetry & Writing Skills',
      keyConcepts: [
        'Appreciation parameters: About the poem/poet, Theme, Poetic style/language, Poetic devices, Special features, Message/Opinion',
        'Summary writing rules: Read comprehension passage, extract central idea, write 1 cohesive paragraph without copying verbatim',
      ],
      coreFormulasAndDefinitions: [
        'Appreciation Checklist: Title & Poet -> Central Idea -> Rhyme Scheme & Figures of Speech -> Message',
      ],
      expectedDiagrams: [
        '6-point appreciation rubric checklist',
      ],
      examFocusTopics: [
        'Identifying figures of speech (Alliteration, Metaphor, Paradox, Personification, Inversion)',
      ],
    },
  ],
};

export function getChaptersForSelection(
  academicClass: AcademicClass,
  board: BoardName,
  subject: SubjectName
): ChapterSyllabus[] {
  const key: SyllabusKey = `${academicClass}|${board}|${subject}`;
  return SYLLABUS_CATALOG[key] ?? [];
}

export function findChapterById(
  academicClass: AcademicClass,
  board: BoardName,
  subject: SubjectName,
  chapterId: string
): ChapterSyllabus | undefined {
  return getChaptersForSelection(academicClass, board, subject).find(
    (c) => c.id === chapterId
  );
}
