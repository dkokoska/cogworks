"""Curriculum units, experimental presets, pedigrees, pathogens, drugs, quiz, rubrics, atlas & 24 SM-2 cards for Molecular Genetics, Lab Methods & Microbiology (molbio)."""

from __future__ import annotations

from typing import Any

MOLBIO_UNITS: list[dict[str, Any]] = [
    {
        "id": "mb1-assays",
        "code": "Unit 1",
        "title": "Electrophoresis, Blots & Protein Separation",
        "subtitle": "Native vs SDS-PAGE (Non-Reducing & Reducing), SNoW DRoP Blots, ELISA & Chromatography",
        "duration_min": 22,
        "accent": "#14b8a6",
        "description": "Predict exact migration bands across Native PAGE, Non-Reducing SDS-PAGE, and Reducing β-ME/DTT SDS-PAGE, match target biomolecules to Southern/Northern/Western blots, and master Indirect/Sandwich ELISA and Affinity/Ion-Exchange/Size-Exclusion chromatography.",
        "key_concepts": ["SDS-PAGE", "Western Blot", "Southern Blot", "Northern Blot", "Sandwich ELISA"],
    },
    {
        "id": "mb2-pcr-crispr",
        "code": "Unit 2",
        "title": "PCR, Restriction Digests, Sequencing & CRISPR",
        "subtitle": "2^n Exponential Amplification, RT-qPCR ΔΔCt, Circular vs Linear Plasmids & Cas9 NHEJ/HDR",
        "duration_min": 22,
        "accent": "#06b6d4",
        "description": "Calculate PCR amplicon scaling and RT-qPCR 2^(-ΔΔCt) fold expression, map circular plasmid vs linear DNA restriction fragment ladders, read Sanger ddNTP chain-termination gels, and design sgRNA + NGG PAM CRISPR-Cas9 edits.",
        "key_concepts": ["RT-qPCR", "Restriction Mapping", "Sanger ddNTP", "CRISPR-Cas9", "cDNA Library"],
    },
    {
        "id": "mb3-regulation",
        "code": "Unit 3",
        "title": "Gene Regulation, Operons & Epigenetics",
        "subtitle": "Lac/Trp Operon Mutants, Histone Acetylation vs DNA Methylation, Alternative Splicing & RNAi",
        "duration_min": 20,
        "accent": "#8b5cf6",
        "description": "Control prokaryotic negative inducible (Lac + CAP-cAMP) and repressible (Trp attenuation) operons alongside eukaryotic chromatin remodeling (HAT vs HDAC, CpG methylation), enhancers, alternative splicing, and miRNA/siRNA silencing.",
        "key_concepts": ["Lac Operon", "Trp Operon", "Histone Acetylation", "DNA Methylation", "RNA Interference"],
    },
    {
        "id": "mb4-pedigrees",
        "code": "Unit 4",
        "title": "Pedigrees, Linkage Mapping & Non-Mendelian Inheritance",
        "subtitle": "Autosomal/X-Linked/Mitochondrial Rule-Outs, Recombination Frequencies (cM), Epistasis & Imprinting",
        "duration_min": 24,
        "accent": "#f59e0b",
        "description": "Eliminate impossible inheritance modes from 3-generation clinical pedigrees in seconds, compute linkage map distances (1% RF = 1 cM) cleanly, and analyze genomic imprinting, incomplete penetrance, variable expressivity, and epistasis.",
        "key_concepts": ["X-Linked Recessive", "Mitochondrial Inheritance", "Recombination Frequency", "Genomic Imprinting", "Epistasis"],
    },
    {
        "id": "mb5-micro",
        "code": "Unit 5",
        "title": "Bacterial Architecture, Horizontal Transfer & Antibiotics",
        "subtitle": "Gram+ Peptidoglycan vs Gram− LPS Outer Membrane, F+/Hfr Conjugation & Drug Targets",
        "duration_min": 22,
        "accent": "#22c55e",
        "description": "Contrast Gram-positive peptidoglycan walls against Gram-negative periplasm/LPS outer membranes, trace Transformation, Transduction, and Conjugation (F' vs Hfr), and match β-lactams, glycopeptides, 30S/50S blockers, fluoroquinolones & rifampin.",
        "key_concepts": ["Gram-Negative", "Peptidoglycan", "Bacterial Conjugation", "Hfr Mapping", "Beta-Lactams"],
    },
    {
        "id": "mb6-virology",
        "code": "Unit 6",
        "title": "Virology, Baltimore Replication & Antivirals",
        "subtitle": "+ssRNA vs −ssRNA (Packaged RdRp), Retrovirus RT/Integrase, Lytic vs Lysogenic & Prions",
        "duration_min": 20,
        "accent": "#f43f5e",
        "description": "Distinguish enveloped vs capsid stability, immediately-translated +ssRNA vs RdRp-carrying −ssRNA, Retrovirus Reverse Transcriptase + Integrase + Protease lifecycles, lytic/lysogenic prophages, Prion PrP^Sc misfolding, and targeted antivirals.",
        "key_concepts": ["Reverse Transcriptase", "Positive-Sense RNA", "Negative-Sense RNA", "Lytic vs Lysogenic", "Prion Misfolding"],
    },
]

GEL_PROTEIN_PRESETS: list[dict[str, Any]] = [
    {
        "id": "igg_antibody",
        "label": "IgG Antibody Heterotetramer (150 kDa)",
        "category": "Disulfide-Linked Oligomer",
        "native_bands": [{"label": "Intact IgG (H2L2)", "kda": 150, "intensity": 1.0, "is_target": True}],
        "sds_nonreducing_bands": [{"label": "Covalent H2L2 Tetramer (disulfides intact)", "kda": 150, "intensity": 1.0, "is_target": True}],
        "sds_reducing_bands": [
            {"label": "Heavy Chain (×2)", "kda": 50, "intensity": 0.95, "is_target": True},
            {"label": "Light Chain (×2)", "kda": 25, "intensity": 0.75, "is_target": False},
        ],
        "western_target": "Anti-Heavy-Chain Primary Antibody",
        "note": "Heavy (50 kDa) and Light (25 kDa) chains stay covalently tethered by S−S bridges in SDS unless β-mercaptoethanol or DTT reduces them.",
    },
    {
        "id": "insulin_dimer",
        "label": "Mature Insulin A+B Chains (5.8 -> 3.4 + 2.4 kDa)",
        "category": "Preproinsulin Processing",
        "native_bands": [{"label": "Hexamer / Zinc Complex (~35 kDa)", "kda": 35, "intensity": 0.9, "is_target": True}],
        "sds_nonreducing_bands": [{"label": "Disulfide A+B Heterodimer", "kda": 5.8, "intensity": 1.0, "is_target": True}],
        "sds_reducing_bands": [
            {"label": "B-Chain", "kda": 3.4, "intensity": 0.85, "is_target": True},
            {"label": "A-Chain", "kda": 2.4, "intensity": 0.8, "is_target": False},
        ],
        "western_target": "Anti-Insulin B-Chain Antibody",
        "note": "Non-reducing SDS strips zinc-hexamer clustering down to 5.8 kDa; DTT breaks interchain cystines into separate 3.4 and 2.4 kDa chains.",
    },
    {
        "id": "noncovalent_homodimer",
        "label": "Non-Covalent Signaling Homodimer (120 kDa)",
        "category": "Hydrogen/Hydrophobic Dimer",
        "native_bands": [{"label": "Active Native Homodimer", "kda": 120, "intensity": 1.0, "is_target": True}],
        "sds_nonreducing_bands": [{"label": "Denatured Monomer (SDS breaks non-covalent)", "kda": 60, "intensity": 1.0, "is_target": True}],
        "sds_reducing_bands": [{"label": "Denatured Monomer (60 kDa)", "kda": 60, "intensity": 1.0, "is_target": True}],
        "western_target": "Anti-Kinase Monomer Antibody",
        "note": "Classic MCAT discriminator: if non-reducing SDS ALREADY drops the band from 120 to 60 kDa (and DTT changes nothing), subunits were held ONLY by non-covalent interactions!",
    },
    {
        "id": "truncated_kinase",
        "label": "WT vs Nonsense-Mutant Receptor (90 vs 42 kDa)",
        "category": "Premature Stop Codon Assay",
        "native_bands": [
            {"label": "WT Receptor", "kda": 90, "intensity": 0.85, "is_target": True},
            {"label": "Nonsense Truncation (Mutant)", "kda": 42, "intensity": 0.85, "is_target": True},
        ],
        "sds_nonreducing_bands": [
            {"label": "WT Receptor (90 kDa)", "kda": 90, "intensity": 0.85, "is_target": True},
            {"label": "Nonsense Truncation (42 kDa)", "kda": 42, "intensity": 0.85, "is_target": True},
        ],
        "sds_reducing_bands": [
            {"label": "WT Monomer (90 kDa)", "kda": 90, "intensity": 0.85, "is_target": True},
            {"label": "Truncated Monomer (42 kDa)", "kda": 42, "intensity": 0.85, "is_target": True},
        ],
        "western_target": "N-Terminal Epitope Antibody (sees both)",
        "note": "Missense mutation leaves size ~90 kDa unchanged on Western blot; Nonsense premature stop codon shifts migration cleanly down to 42 kDa.",
    },
]

DNA_DIGEST_PRESETS: list[dict[str, Any]] = [
    {
        "id": "circular_plasmid_6kb",
        "label": "Circular pUC Vector Plasmid (6.0 kb)",
        "topology": "circular",
        "total_kb": 6.0,
        "cuts": {"EcoRI": [1.0, 4.5], "BamHI": [2.2], "HindIII": [5.4]},
        "note": "In a closed CIRCLE, k restriction cuts yield exactly k DNA fragments (1 cut linearizes to 1 band; 2 cuts yield 2 bands).",
    },
    {
        "id": "linear_amplicon_45kb",
        "label": "Linear PCR Genomic Amplicon (4.5 kb)",
        "topology": "linear",
        "total_kb": 4.5,
        "cuts": {"EcoRI": [1.2, 3.0], "BamHI": [2.1], "HindIII": [0.7, 3.8]},
        "note": "In a LINEAR DNA strand, k restriction cuts yield k + 1 fragments (e.g., 2 EcoRI cuts slice the strand into 3 pieces).",
    },
]

PEDIGREE_CASES: list[dict[str, Any]] = [
    {
        "id": "cystic_fibrosis_ar",
        "title": "Case 1 · Recurrent Pulmonary Mucus & Sweat-Chloride Elevation",
        "correct_pattern": "autosomal_recessive",
        "pattern_label": "Autosomal Recessive",
        "phenotype_summary": "Unaffected carrier parents in Generation I & II give birth to an affected daughter (III-2) and affected son.",
        "rule_outs": [
            "Skipped generation (unaffected parents -> affected child) rules OUT Autosomal Dominant & X-Linked Dominant.",
            "Affected daughter from an UNAFFECTED father rules OUT X-Linked Recessive!",
        ],
        "recurrence_risk": "25% per pregnancy if both parents are obligate heterozygotes (Aa × Aa).",
        "generations": [
            [{"id": "I-1", "sex": "M", "affected": False}, {"id": "I-2", "sex": "F", "affected": False}],
            [{"id": "II-1", "sex": "M", "affected": False}, {"id": "II-2", "sex": "F", "affected": False}, {"id": "II-3", "sex": "M", "affected": True}, {"id": "II-4", "sex": "F", "affected": False}],
            [{"id": "III-1", "sex": "M", "affected": False}, {"id": "III-2", "sex": "F", "affected": True}, {"id": "III-3", "sex": "M", "affected": False}],
        ],
    },
    {
        "id": "huntingtons_ad",
        "title": "Case 2 · Midlife Chorea & CAG Trinucleotide Expansion",
        "correct_pattern": "autosomal_dominant",
        "pattern_label": "Autosomal Dominant",
        "phenotype_summary": "Every generation shows affected individuals; affected father II-1 passes the condition directly to son III-1.",
        "rule_outs": [
            "No skipped generations + ~50% transmission supports Dominant inheritance.",
            "Male-to-male transmission (II-1 father -> III-1 son) strictly rules OUT ALL X-Linked and Mitochondrial modes!",
        ],
        "recurrence_risk": "50% per pregnancy when one parent is affected heterozygote (Aa × aa).",
        "generations": [
            [{"id": "I-1", "sex": "M", "affected": True}, {"id": "I-2", "sex": "F", "affected": False}],
            [{"id": "II-1", "sex": "M", "affected": True}, {"id": "II-2", "sex": "F", "affected": False}, {"id": "II-3", "sex": "F", "affected": True}],
            [{"id": "III-1", "sex": "M", "affected": True}, {"id": "III-2", "sex": "F", "affected": False}, {"id": "III-3", "sex": "F", "affected": False}],
        ],
    },
    {
        "id": "hemophilia_xlr",
        "title": "Case 3 · Delayed Hemarthrosis Bleeding (Factor VIII Deficiency)",
        "correct_pattern": "x_linked_recessive",
        "pattern_label": "X-Linked Recessive",
        "phenotype_summary": "Carrier mothers transmit the condition almost exclusively to sons across generations; ZERO father-to-son transmission.",
        "rule_outs": [
            "Skipped generation + unaffected carrier parents rules OUT Dominant modes.",
            "Affected grandfather I-1 passes ZERO phenotype to son II-1, yet daughter II-2 (carrier) has affected son III-1 -> classic X-Linked Recessive criss-cross!",
        ],
        "recurrence_risk": "50% of SONS affected (25% of all children) for carrier mother X^A X^a × normal father X^A Y.",
        "generations": [
            [{"id": "I-1", "sex": "M", "affected": True}, {"id": "I-2", "sex": "F", "affected": False}],
            [{"id": "II-1", "sex": "M", "affected": False}, {"id": "II-2", "sex": "F", "affected": False}, {"id": "II-3", "sex": "M", "affected": False}],
            [{"id": "III-1", "sex": "M", "affected": True}, {"id": "III-2", "sex": "F", "affected": False}, {"id": "III-3", "sex": "M", "affected": True}],
        ],
    },
    {
        "id": "rett_xld",
        "title": "Case 4 · Early Neurodevelopmental Loss & Father->Daughter Transmission",
        "correct_pattern": "x_linked_dominant",
        "pattern_label": "X-Linked Dominant",
        "phenotype_summary": "Affected father I-1 transmits phenotype to 100% of his daughters (II-2, II-4) and 0% of his sons (II-1).",
        "rule_outs": [
            "Affected father passing trait to 100% of daughters and 0% of sons is the smoking gun for X-Linked Dominant!",
            "Zero male-to-male transmission (rules out Autosomal Dominant); present in every generation (rules out Recessive).",
        ],
        "recurrence_risk": "100% of daughters and 0% of sons affected if father is X^A Y; 50% of all children if mother is X^A X^a.",
        "generations": [
            [{"id": "I-1", "sex": "M", "affected": True}, {"id": "I-2", "sex": "F", "affected": False}],
            [{"id": "II-1", "sex": "M", "affected": False}, {"id": "II-2", "sex": "F", "affected": True}, {"id": "II-3", "sex": "M", "affected": False}, {"id": "II-4", "sex": "F", "affected": True}],
            [{"id": "III-1", "sex": "M", "affected": True}, {"id": "III-2", "sex": "F", "affected": True}, {"id": "III-3", "sex": "M", "affected": False}],
        ],
    },
    {
        "id": "lhon_mito",
        "title": "Case 5 · Bilateral Optic Neuropathy & Ragged Red Muscle Fibers",
        "correct_pattern": "mitochondrial",
        "pattern_label": "Mitochondrial (Maternal Cytoplasmic)",
        "phenotype_summary": "Affected mother I-2 transmits disease to ALL children (both sons and daughters), while affected son II-1 transmits to ZERO grandchildren.",
        "rule_outs": [
            "100% transmission from affected mother to ALL sons AND daughters (unmatched by Mendelian ratios).",
            "Affected father II-1 has ZERO affected offspring -> 100% diagnostic of Mitochondrial inheritance!",
        ],
        "recurrence_risk": "~100% if mother affected (subject to heteroplasmy severity); 0% if only father affected.",
        "generations": [
            [{"id": "I-1", "sex": "M", "affected": False}, {"id": "I-2", "sex": "F", "affected": True}],
            [{"id": "II-1", "sex": "M", "affected": True}, {"id": "II-2", "sex": "F", "affected": True}, {"id": "II-3", "sex": "M", "affected": True}],
            [{"id": "III-1", "sex": "M", "affected": False}, {"id": "III-2", "sex": "F", "affected": False}, {"id": "III-3", "sex": "M", "affected": True}, {"id": "III-4", "sex": "F", "affected": True}],
        ],
    },
]

MICROBE_ORGANISMS: list[dict[str, Any]] = [
    {
        "id": "staph_aureus",
        "name": "Staphylococcus aureus (Gram+ Cocci)",
        "classification": "Bacteria · Gram-Positive",
        "envelope": "Thick exposed Peptidoglycan cell wall + Teichoic acids (Purple crystal violet; NO outer LPS membrane)",
        "lifecycle_steps": ["1. Nutrient uptake across exposed peptidoglycan", "2. D-Ala–D-Ala transpeptidase wall crosslinking", "3. 70S (30S+50S) prokaryotic translation", "4. DNA Gyrase supercoiling & binary fission"],
    },
    {
        "id": "e_coli",
        "name": "Escherichia coli (Gram− Bacilli)",
        "classification": "Bacteria · Gram-Negative",
        "envelope": "Thin Peptidoglycan in periplasm protected by OUTER LPS Endotoxin Lipid-A membrane + small Porins",
        "lifecycle_steps": ["1. Porin entry across outer LPS barrier", "2. Thin periplasmic wall crosslinking", "3. 70S (30S+50S) translation & RNA pol", "4. DNA Gyrase replication & outer-membrane division"],
    },
    {
        "id": "mycobacterium",
        "name": "Mycobacterium tuberculosis (Acid-Fast)",
        "classification": "Bacteria · Mycolic Acid Wall",
        "envelope": "Waxy hydrophobic Mycolic-acid coat (resists standard Gram stain; requires Carbolfuchsin Ziehl-Neelsen)",
        "lifecycle_steps": ["1. Intracellular macrophage survival (blocks phagolysosome)", "2. Mycolic-acid synthesis (InhA)", "3. Bacterial RNA Polymerase transcription", "4. Slow dormancy / granuloma division"],
    },
    {
        "id": "hiv_retrovirus",
        "name": "HIV-1 (Enveloped Diploid +ssRNA Retrovirus)",
        "classification": "Virus · Baltimore Group VI (Retrovirus)",
        "envelope": "Lipid envelope (gp120/gp41 binds CD4 + CCR5/CXCR4); carries Reverse Transcriptase, Integrase & Protease",
        "lifecycle_steps": ["1. CD4 + CCR5 fusion entry", "2. Reverse Transcriptase RNA -> dsDNA (+ high error rate)", "3. Integrase splices provirus into host DNA", "4. Host transcription & Viral Protease polyprotein cleavage"],
    },
    {
        "id": "influenza_neg_rna",
        "name": "Influenza A (Segmented −ssRNA Virus)",
        "classification": "Virus · Baltimore Group V (−ssRNA)",
        "envelope": "Enveloped 8-segment negative-sense RNA carrying its OWN packaged RNA-dependent RNA Polymerase (RdRp)",
        "lifecycle_steps": ["1. Hemagglutinin (HA) sialic-acid receptor endocytosis", "2. M2 proton channel uncoating", "3. Packaged RdRp transcribes −ssRNA -> translatable +mRNA", "4. Neuraminidase (NA) cleaves sialic acid for virion release"],
    },
    {
        "id": "coronavirus_pos_rna",
        "name": "SARS-CoV-2 (Enveloped +ssRNA Virus)",
        "classification": "Virus · Baltimore Group IV (+ssRNA)",
        "envelope": "Enveloped Spike glycoprotein; naked genomic +ssRNA is IMMEDIATELY infectious / translated by host ribosomes",
        "lifecycle_steps": ["1. ACE2 + TMPRSS2 fusion entry", "2. Immediate host-ribosome translation of +ssRNA -> polyprotein", "3. Viral Protease cleaves RdRp replicase complex", "4. Cytoplasmic RNA synthesis & ER-Golgi exocytosis"],
    },
]

ANTIMICROBIAL_AGENTS: list[dict[str, Any]] = [
    {"id": "penicillin", "name": "Penicillin / β-Lactam", "target": "Penicillin-Binding Protein (Transpeptidase)", "scope": "Gram+ strongly effective; classic narrow-spectrum β-lactams struggle through Gram− outer porins unless extended (Ampicillin/Pip-Tazo)"},
    {"id": "vancomycin", "name": "Vancomycin (Glycopeptide)", "target": "D-Ala–D-Ala peptidoglycan precursor cap", "scope": "Gram+ ONLY (bulky 1,450 Da molecule CANNOT pass Gram− outer-membrane porins -> intrinsic Gram− resistance!)"},
    {"id": "tetracycline", "name": "Doxycycline / Tetracycline", "target": "30S prokaryotic ribosomal subunit (A-site tRNA block)", "scope": "Broad-spectrum Gram+ & Gram− bacteriostatic (spares eukaryotic 80S/40S ribosomes)"},
    {"id": "azithromycin", "name": "Azithromycin / Macrolide", "target": "50S prokaryotic ribosomal subunit (translocation block)", "scope": "Gram+ & atypical bacteria (spares human 80S/60S cytosolic ribosomes)"},
    {"id": "ciprofloxacin", "name": "Ciprofloxacin (Fluoroquinolone)", "target": "Prokaryotic DNA Gyrase / Topoisomerase II", "scope": "Broad Gram− & Gram+ bactericidal DNA replication arrest"},
    {"id": "rifampin", "name": "Rifampin (Rifamycin)", "target": "Prokaryotic DNA-dependent RNA Polymerase", "scope": "Key TB/Mycobacterium + bacterial blocker (never solo-treated due to rapid rpoB resistance; orange body fluids)"},
    {"id": "azt_nrti", "name": "Zidovudine / Tenofovir (NRTI)", "target": "Retroviral Reverse Transcriptase (3'-OH chain termination)", "scope": "Blocks HIV Reverse Transcriptase (no 3'-OH prevents phosphodiester linkage); zero effect on bacteria"},
    {"id": "ritonavir", "name": "Ritonavir (HIV Protease Inhibitor)", "target": "Retroviral Protease gag-pol maturation cleavage", "scope": "Blocks infectious HIV virion maturation; zero effect on bacteria"},
    {"id": "oseltamivir", "name": "Oseltamivir (Neuraminidase Inhibitor)", "target": "Influenza Neuraminidase exit cleavage", "scope": "Traps newly budded Influenza virions clumped to host sialic acid; specific to Orthomyxovirus"},
]

MOLBIO_GUIDED_LABS: list[dict[str, Any]] = [
    {
        "id": "mb-lab-1",
        "unit_id": "mb1-assays",
        "title": "Lab 1: Native vs SDS-PAGE (Non-Reducing & Reducing)",
        "goal": "Distinguish covalent disulfide oligomers (IgG, Insulin) from non-covalent complexes on electrophoresis gels and Western blots.",
        "steps": [
            {"id": "mbl1-s1", "title": "Inspect IgG Heterotetramer (Non-Reducing vs Reducing)", "instruction": "Run the IgG Antibody preset under Non-Reducing SDS vs Reducing (+β-ME/DTT) SDS.", "intuition": "SDS denatures shape and adds uniform negative charge, but ONLY reducing agents break S−S disulfide bonds.", "takeaway": "IgG drops from one 150 kDa band (non-reducing) to 50 kDa + 25 kDa bands (reducing).", "action": {"tab": "gel-lab", "gelMode": "protein", "proteinPreset": "igg_antibody"}},
            {"id": "mbl1-s2", "title": "Contrast with Non-Covalent Homodimer (120 kDa)", "instruction": "Switch to Non-Covalent Homodimer and test Non-Reducing SDS.", "intuition": "Hydrogen and hydrophobic subunit bonds shatter immediately in SDS even WITHOUT DTT.", "takeaway": "When 120 kDa drops to 60 kDa under non-reducing SDS, no interchain disulfide bond exists.", "action": {"tab": "gel-lab", "gelMode": "protein", "proteinPreset": "noncovalent_homodimer"}},
        ],
    },
    {
        "id": "mb-lab-2",
        "unit_id": "mb2-pcr-crispr",
        "title": "Lab 2: Restriction Maps, PCR 2^n & RT-qPCR",
        "goal": "Predict DNA fragment counts in circular plasmids vs linear amplicons and convert ΔΔCt into fold expression.",
        "steps": [
            {"id": "mbl2-s1", "title": "Cut Circular 6.0 kb Plasmid vs Linear 4.5 kb DNA", "instruction": "Switch to Restriction & RT-qPCR mode and compare 2 EcoRI cuts in a circle vs a line.", "intuition": "Cutting a circle k times produces k bands; cutting an open line k times produces k + 1 bands.", "takeaway": "Always check plasmid topology before counting gel bands on exam stems!", "action": {"tab": "gel-lab", "gelMode": "dna"}},
        ],
    },
    {
        "id": "mb-lab-3",
        "unit_id": "mb3-regulation",
        "title": "Lab 3: Lac Operon & CAP-cAMP Logic Gates",
        "goal": "Predict wild-type vs lacI− vs Oc operon transcription across Glucose and Lactose states.",
        "steps": [
            {"id": "mbl3-s1", "title": "Test High Glucose + High Lactose Trap", "instruction": "Open the Lac Operon Switchboard with Glucose HIGH and Lactose PRESENT.", "intuition": "Allolactose lifts the repressor, yet high glucose crushes cAMP so CAP cannot recruit RNA polymerase.", "takeaway": "Maximum transcription demands BOTH Low Glucose (+CAP-cAMP) AND High Lactose (no Repressor).", "action": {"tab": "micro-lab", "microMode": "operon"}},
        ],
    },
    {
        "id": "mb-lab-4",
        "unit_id": "mb4-pedigrees",
        "title": "Lab 4: Pedigree Rule-Outs & Linkage (cM) Maps",
        "goal": "Rule out impossible inheritance modes in seconds and order 3 linked genes from recombination percentages.",
        "steps": [
            {"id": "mbl4-s1", "title": "Solve 5 clinical 3-generation pedigrees", "instruction": "Work through Cystic Fibrosis, Huntington's, Hemophilia, Rett & Mitochondrial LHON in Pedigree Solver.", "intuition": "One single male-to-male transmission immediately destroys X-linked & mitochondrial hypotheses.", "takeaway": "Use quick rule-outs rather than guessing every genotype individually.", "action": {"tab": "pedigree-lab", "pedMode": "pedigree"}},
            {"id": "mbl4-s2", "title": "Build a 3-Gene Chromosome Linkage Map", "instruction": "Switch to Linkage & cM Map mode to compute recombination frequency distances.", "intuition": "Two genes >50 cM apart assort independently just as if on separate chromosomes.", "takeaway": "The largest pair distance defines the two outer flanking genes.", "action": {"tab": "pedigree-lab", "pedMode": "linkage"}},
        ],
    },
    {
        "id": "mb-lab-5",
        "unit_id": "mb5-micro",
        "title": "Lab 5: Gram+/− Envelopes & Antibiotic Targets",
        "goal": "Predict why bulky Vancomycin works cleanly on S. aureus yet bounces off E. coli.",
        "steps": [
            {"id": "mbl5-s1", "title": "Test Vancomycin vs E. coli & S. aureus", "instruction": "Select E. coli (Gram−) with Vancomycin, then swap to S. aureus (Gram+).", "intuition": "Gram− bacteria wrap thin peptidoglycan behind a selective outer LPS lipid membrane whose porins exclude Vancomycin.", "takeaway": "Outer membrane exclusion explains classic intrinsic Gram− resistance.", "action": {"tab": "micro-lab", "microMode": "pathogen", "organismId": "e_coli", "drugId": "vancomycin"}},
        ],
    },
    {
        "id": "mb-lab-6",
        "unit_id": "mb6-virology",
        "title": "Lab 6: Retroviruses, +/−ssRNA & Antivirals",
        "goal": "Match Baltimore viral replication classes to Reverse Transcriptase, RdRp, and Neuraminidase blockers.",
        "steps": [
            {"id": "mbl6-s1", "title": "Block HIV Reverse Transcriptase vs Influenza NA", "instruction": "Inspect HIV + AZT (3'-OH termination) vs Influenza −ssRNA + Oseltamivir.", "intuition": "Viruses without pre-packaged RdRp must bring +ssRNA ready for host ribosomes; −ssRNA virions must pack their own RdRp.", "takeaway": "Host-ribosome sparing explains selective antiviral & 30S/50S antibiotic pharmacology.", "action": {"tab": "micro-lab", "microMode": "pathogen", "organismId": "hiv_retrovirus", "drugId": "azt_nrti"}},
        ],
    },
]

MOLBIO_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "mb-q1", "unit_id": "mb1-assays", "question": "A 160 kDa protein complex runs as a single 160 kDa band on Native PAGE and a single 160 kDa band on Non-Reducing SDS-PAGE, but yields 55 kDa and 25 kDa bands under Reducing (+β-ME) SDS-PAGE. What holds the subunits together?", "options": ["Weak hydrophobic contacts only", "Covalent interchain disulfide bonds (S−S)", "Ionic salt bridges disrupted by SDS", "Hydrogen bonding along β-sheets"], "correct_index": 1, "explanation": "Because SDS alone failed to dissociate the 160 kDa oligomer while β-mercaptoethanol split it into 55 + 25 kDa chains, interchain disulfide bridges link the subunits (similar to an H2L2 antibody)."},
    {"id": "mb-q2", "unit_id": "mb1-assays", "question": "Using the SNoW DRoP mnemonic, which technique detects specific mRNA transcript abundance across tissues?", "options": ["Southern Blot", "Northern Blot", "Western Blot", "Southwestern Blot"], "correct_index": 1, "explanation": "SNoW DRoP: Southern -> DNA, Northern -> RNA, O -> O, Western -> Protein."},
    {"id": "mb-q3", "unit_id": "mb2-pcr-crispr", "question": "A 6.0 kb circular plasmid contains TWO EcoRI restriction sites (at 1.0 kb and 4.5 kb). Complete EcoRI digestion produces how many bands and of what sizes?", "options": ["3 bands: 1.0 kb, 3.5 kb, 1.5 kb", "2 bands: 3.5 kb and 2.5 kb", "1 linearized 6.0 kb band", "4 bands"], "correct_index": 1, "explanation": "Two cuts in a CIRCLE give two fragments: 4.5 − 1.0 = 3.5 kb and wrap-around (6.0 − 4.5) + 1.0 = 2.5 kb."},
    {"id": "mb-q4", "unit_id": "mb2-pcr-crispr", "question": "In RT-qPCR comparing drug-treated cells vs vehicle control, ΔΔCt = −3.0 (treated amplifies 3 cycles EARLIER than control). Assuming 100% PCR efficiency, target mRNA expression is:", "options": ["3-fold lower", "8-fold higher", "1/8 as high", "9-fold higher"], "correct_index": 1, "explanation": "Fold change = 2^(−ΔΔCt) = 2^(+3) = 8-fold higher mRNA abundance (fewer Ct cycles needed = MORE starting cDNA template!)."},
    {"id": "mb-q5", "unit_id": "mb2-pcr-crispr", "question": "Which short sequence immediately adjacent to the target DNA must SpCas9 recognize before introducing a double-strand break?", "options": ["Shine-Dalgarno sequence", "5'-NGG-3' PAM sequence", "3' poly-A tail", "Kozak consensus"], "correct_index": 1, "explanation": "Cas9 only unwinds and cleaves target DNA complementary to its sgRNA if a Protospacer Adjacent Motif (PAM, classically 5'-NGG-3') sits right next to the target."},
    {"id": "mb-q6", "unit_id": "mb3-regulation", "question": "In E. coli carrying a constitutive operator mutation (O^c) plus normal wild-type CAP signaling, when is β-galactosidase transcribed strongly?", "options": ["Never—lacI still blocks RNA polymerase", "Constitutively even without lactose (boosted higher when glucose is LOW)", "Only when glucose is high", "Only after tryptophan depletion"], "correct_index": 1, "explanation": "O^c prevents repressor binding (cis-acting!), so transcription occurs regardless of lactose, reaching peak output when low glucose activates CAP-cAMP."},
    {"id": "mb-q7", "unit_id": "mb3-regulation", "question": "Which chromatin modification removes positive charges on histone lysine tails, loosening nucleosomes to INCREASE gene transcription?", "options": ["Histone Deacetylase (HDAC)", "CpG island DNA Methyltransferase", "Histone Acetyltransferase (HAT)", "Polycomb H3K27 trimethylation"], "correct_index": 2, "explanation": "Acetylating positively charged lysine side chains neutralizes electrostatic attraction to negatively charged DNA phosphate backbones -> euchromatin!"},
    {"id": "mb-q8", "unit_id": "mb4-pedigrees", "question": "In a clinical pedigree, an affected father passes a neurological condition directly to his biological son. Which inheritance pattern(s) are IMMEDIATELY ruled out?", "options": ["Autosomal Dominant and Autosomal Recessive", "X-Linked Recessive, X-Linked Dominant, and Mitochondrial", "Autosomal Dominant only", "None—all modes allow father-to-son transmission"], "correct_index": 1, "explanation": "Fathers pass ONLY their Y chromosome (no X, and negligible mitochondria) to sons—so ANY father-to-son transmission rules out X-linked and mitochondrial inheritance."},
    {"id": "mb-q9", "unit_id": "mb4-pedigrees", "question": "Three linked genes show recombination frequencies: A–B = 12%, B–C = 5%, A–C = 7%. What is the linear order of the genes?", "options": ["A — B — C", "A — C — B", "B — A — C", "Unlinked"], "correct_index": 1, "explanation": "Longest distance (12 cM = A to B) places A and B on the outside, with C sitting 7 cM from A and 5 cM from B -> order A — C — B."},
    {"id": "mb-q10", "unit_id": "mb5-micro", "question": "Why is Vancomycin clinically effective against MRSA (Gram-positive) yet ineffective orally/systemically against E. coli (Gram-negative)?", "options": ["E. coli lacks peptidoglycan completely", "Gram-negative outer LPS membrane porins physically exclude bulky glycopeptides like Vancomycin", "E. coli modifies 80S eukaryotic ribosomes", "Vancomycin only acts inside viral capsids"], "correct_index": 1, "explanation": "Gram− bacteria possess a thin peptidoglycan wall hidden behind an outer lipid/LPS membrane whose narrow porin channels block huge Vancomycin molecules."},
    {"id": "mb-q11", "unit_id": "mb5-micro", "question": "During bacterial Horizontal Gene Transfer, which process uses a bacteriophage virus mistakenly packaging host chromosomal DNA?", "options": ["Transformation", "Generalized Transduction", "F+ Conjugation", "Hfr Recombination"], "correct_index": 1, "explanation": "Transduction is phage-mediated transfer; Transformation imports naked extracellular DNA (competence); Conjugation passes plasmid/Hfr DNA via sex pilus."},
    {"id": "mb-q12", "unit_id": "mb6-virology", "question": "Why MUST a purified negative-sense (−) single-stranded RNA virus pack its own RNA-dependent RNA Polymerase inside the virion, whereas a (+)ssRNA virus does not?", "options": ["Host cells lack ribosomes in the cytoplasm", "Host RNA polymerases cannot transcribe −ssRNA templates directly into translatable +mRNA", "−ssRNA immediately integrates into human telomeres", "−ssRNA translates into reverse transcriptase via host mitochondria"], "correct_index": 1, "explanation": "Host cells lack RNA-dependent RNA Polymerase (RdRp). Positive-sense RNA can be read immediately by host ribosomes to synthesize RdRp; negative-sense RNA cannot be translated first and therefore brings packaged RdRp."},
]

MOLBIO_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "mb-rub1", "unit_id": "mb1-assays", "topic": "SDS-PAGE Reducing vs Non-Reducing Proof", "prompt": "You purify a 100 kDa secreted cytokine receptor complex. Native PAGE = 100 kDa; Non-Reducing SDS-PAGE = 50 kDa; Reducing SDS-PAGE = 25 kDa. Deduce the subunit architecture and bond types.", "rubric_criteria": ["Native -> Non-Reducing drop (100 -> 50 kDa) proves two 50 kDa halves held NON-COVALENTLY", "Non-Reducing -> Reducing drop (50 -> 25 kDa) proves each 50 kDa half contains two 25 kDa chains linked by DISULFIDE (S−S) bonds", "Final stoichiometry: dimer of disulfide-linked dimers ((25kDa-S-S-25kDa)2)"], "model_answer": "Each 50 kDa unit splits in DTT to 25 kDa, proving two 25 kDa polypeptides joined by covalent disulfide bridges; the two 50 kDa dimers then associate non-covalently into the native 100 kDa tetramer."},
    {"id": "mb-rub2", "unit_id": "mb2-pcr-crispr", "topic": "CRISPR-Cas9 NHEJ Knockout vs HDR Repair", "prompt": "Compare Non-Homologous End Joining (NHEJ) vs Homology-Directed Repair (HDR) after Cas9 cuts DNA, and state when a lab chooses each.", "rubric_criteria": ["NHEJ ligates ends directly with random indels -> frameshift gene knockout", "HDR supplies exogenous donor template -> precise knock-in or point-mutation repair (active in S/G2)", "Role of sgRNA specificity + 5'-NGG-3' PAM"], "model_answer": "Cas9 directed by sgRNA adjacent to a 5'-NGG-3' PAM introduces a double-strand break. Fast error-prone NHEJ introduces indels causing frameshift knockouts; supplying a homologous donor template drives precise HDR sequence replacement."},
    {"id": "mb-rub3", "unit_id": "mb3-regulation", "topic": "Lac Operon Merodiploid Logic", "prompt": "Predict β-galactosidase expression in an E. coli partial diploid (merodiploid) genotype `I− P+ O+ Z+ / I+ P+ O^c Z−` with and without lactose (assuming low glucose).", "rubric_criteria": ["LacI repressor is TRANS-acting (diffusible protein from I+ covers O+)", "Operator O^c is CIS-acting ONLY (governs adjacent Z−, not Z+ on the other DNA molecule)", "Therefore WT Z+ remains properly inducible: OFF without lactose, ON with lactose"], "model_answer": "Because LacI is a diffusible trans-acting repressor, I+ shuts down the wild-type O+ promoter in the absence of lactose. The constitutive O^c mutation only acts in cis on its dead Z− copy, leaving functional β-gal inducible."},
    {"id": "mb-rub4", "unit_id": "mb4-pedigrees", "topic": "Pedigree Rule-Out Walkthrough", "prompt": "Explain how an MCAT student can separate Autosomal Recessive, X-Linked Recessive, and Mitochondrial traits using ONLY affected daughters and father->offspring ratios.", "rubric_criteria": ["Affected daughter with unaffected father rules out X-Linked Recessive", "Any affected father->son rules out both X-linked and Mitochondrial", "Mother affected -> 100% of ALL kids affected points to Mitochondrial"], "model_answer": "1) Check father->son transmission: eliminates X-linked & mitochondrial. 2) Check affected female with unaffected father: eliminates X-linked recessive. 3) Check affected mother transmitting to 100% of kids + zero paternal transmission -> mitochondrial."},
    {"id": "mb-rub5", "unit_id": "mb5-micro", "topic": "Selective Bacterial Pharmacology", "prompt": "Why do antibiotics targeting bacterial 30S/50S ribosomes, peptidoglycan, and DNA Gyrase spare healthy human cells—except for one organelle side effect at high dose?", "rubric_criteria": ["Human cytosolic ribosomes are 80S (40S+60S) vs bacterial 70S (30S+50S)", "Human cells lack peptidoglycan walls completely", "Endosymbiotic mitochondria retain 70S-like (~55S) ribosomes creating rare mitochondrial toxicity"], "model_answer": "Humans lack peptidoglycan and use 80S cytosolic ribosomes, creating wide therapeutic index—though high-dose aminoglycosides/chloramphenicol can occasionally inhibit bacterial-origin mitochondrial ribosomes."},
    {"id": "mb-rub6", "unit_id": "mb6-virology", "topic": "Retrovirus HAART Combination Therapy", "prompt": "Why does HIV therapy combine Reverse Transcriptase inhibitors (NRTIs), Integrase inhibitors, and Protease inhibitors instead of single-drug monotherapy?", "rubric_criteria": ["Reverse Transcriptase lacks 3'->5' exonuclease proofreading -> rapid viral mutation escape", "Three independent enzymatic bottlenecks drop simultaneous escape odds multiplicatively", "Distinguish provirus DNA entry vs polyprotein maturation"], "model_answer": "HIV Reverse Transcriptase has high error rates and zero proofreading, selecting single-drug resistance within weeks. Blocking RT, Integrase, and Protease concurrently reduces escape probability multiplicatively."},
]

MOLBIO_ASSAYS: list[dict[str, str]] = [
    {"name": "Native vs SDS-PAGE", "target": "Quaternary complexes vs subunit MW", "meaning": "Native keeps charge/shape/bonds intact; SDS-PAGE linearizes proteins by weight (− charges proportional to kDa); DTT/β-ME breaks ONLY disulfide S−S bonds."},
    {"name": "Southern / Northern / Western (SNoW DRoP)", "target": "DNA / RNA / Protein", "meaning": "Southern = genomic DNA probe; Northern = mRNA transcript levels & splicing; Western = specific antibody-tagged protein abundance & size."},
    {"name": "ELISA (Indirect vs Sandwich)", "target": "Antibody or Antigen quantification", "meaning": "Sandwich ELISA traps antigen between capture + HRP-linked detection antibody for high clinical sensitivity/specificity."},
    {"name": "RT-qPCR (2^−ΔΔCt)", "target": "Quantitative mRNA fold change", "meaning": "Reverse-transcribes mRNA -> cDNA, then measures fluorescent cycle threshold Ct (lower Ct = higher initial mRNA!)."},
    {"name": "Sanger ddNTP Sequencing", "target": "Exact nucleotide sequence", "meaning": "Dideoxynucleotides lack a 3'-OH group, terminating polymerase extension randomly at every position for capillary gel readout."},
    {"name": "CRISPR-Cas9 Genome Edit", "target": "Targeted DNA double-strand break", "meaning": "sgRNA matches 20-nt target next to 5'-NGG-3' PAM; NHEJ knocks out via indels, whereas HDR inserts donor template."},
    {"name": "Chromatography (Ion / Size / Affinity)", "target": "Biochemical protein purification", "meaning": "Size-Exclusion elutes LARGEST proteins FIRST (bypassing beads); Cation-exchange binds (+) charged proteins at pH < pI."},
    {"name": "Flow Cytometry / FACS", "target": "Single-cell surface markers", "meaning": "Fluorescent antibodies (e.g., CD4+ vs CD8+) sort live heterogeneous cell populations rapidly."},
    {"name": "DNA Microarray / RNA-Seq", "target": "Genome-wide expression heatmap", "meaning": "Compares transcriptomes simultaneously between healthy vs tumor tissue."},
    {"name": "Co-Immunoprecipitation (Co-IP)", "target": "Protein–protein binding partners", "meaning": "Pulls down Protein X with immobilized antibody to see which partner Protein Y co-migrates on Western blot."},
]

MOLBIO_DRUG_TARGETS: list[dict[str, str]] = [
    {"name": "β-Lactams (Penicillins/Cephalosporins)", "mechanism": "Irreversibly acylate Transpeptidase (PBP) blocking peptidoglycan crosslinks", "note": "Bactericidal on actively dividing bacteria; β-lactamase resistance thwarted by Clavulanate."},
    {"name": "Vancomycin (Glycopeptide)", "mechanism": "Caps D-Ala–D-Ala precursor tail directly", "note": "Gram+ only (MRSA, C. diff); VRE mutates D-Ala–D-Ala -> D-Ala–D-Lac."},
    {"name": "Aminoglycosides & Tetracyclines", "mechanism": "Bind bacterial 30S ribosomal subunit (initiation error / A-site block)", "note": "Aminoglycosides bactericidal (require O2-dependent transport -> fail on strict anaerobes)."},
    {"name": "Macrolides (Azithromycin) & Clindamycin", "mechanism": "Bind bacterial 50S subunit blocking translocation / peptide transfer", "note": "Spares eukaryotic 80S ribosomes."},
    {"name": "Fluoroquinolones (Ciprofloxacin)", "mechanism": "Inhibit prokaryotic DNA Gyrase (Topoisomerase II/IV)", "note": "Prevents replication supercoil unwinding."},
    {"name": "Rifampin", "mechanism": "Inhibits prokaryotic DNA-dependent RNA Polymerase", "note": "Classic antimycobacterial agent; induces hepatic CYP450 enzymes."},
    {"name": "NRTIs (AZT, Tenofovir)", "mechanism": "Nucleoside analogs lacking 3'-OH terminate Retroviral RT DNA synthesis", "note": "Selectively binds viral Reverse Transcriptase."},
    {"name": "HIV Protease Inhibitors (−navir)", "mechanism": "Prevent gag-pol polyprotein cleavage into mature capsid proteins", "note": "Yields non-infectious immature virions."},
    {"name": "Oseltamivir (Tamiflu)", "mechanism": "Blocks Influenza Neuraminidase sialic-acid cleavage", "note": "Traps viral progeny tethered to host membrane."},
    {"name": "Acyclovir (Guanosine Analog)", "mechanism": "Activated selectively by Herpesvirus Thymidine Kinase -> viral DNA chain termination", "note": "Spares uninfected human cells lacking viral TK."},
]

MOLBIO_LANDMARKS: list[dict[str, str]] = [
    {"title": "Griffith Transformation (1928) & Avery–MacLeod–McCarty (1944)", "finding": "Heat-killed S-strain Pneumococcus transformed harmless R-strain; ONLY DNase (not RNase or Protease) abolished transformation.", "lesson": "Proved DNA is the chemical transforming principle carrying genetic information."},
    {"title": "Hershey–Chase Blender Experiment (1952)", "finding": "32P-labeled phage DNA entered bacterial pellets while 35S-labeled protein coats remained in supernatant.", "lesson": "Confirmed nucleic acid, not protein capsid, enters host bacteria as viral heredity."},
    {"title": "Meselson–Stahl Density Gradient (1958)", "finding": "15N -> 14N E. coli shift gave 100% hybrid intermediate DNA at Gen 1 and 50% hybrid + 50% light at Gen 2.", "lesson": "Ruled out conservative and dispersive models; proved Semiconservative DNA replication."},
    {"title": "Jacob & Monod Lac Operon Model (1961)", "finding": "Merodiploid bacterial mutants separated trans-acting diffusible repressors (LacI) from cis-acting operator DNA.", "lesson": "Established inducible gene regulation & negative/positive transcription switching."},
    {"title": "Kary Mullis PCR & Sanger Chain Termination", "finding": "Thermostable Taq polymerase + ddNTP terminators turned trace DNA amplification & base-by-base reading routine.", "lesson": "Built the foundation of molecular diagnostics and RT-qPCR viral testing."},
    {"title": "Doudna & Charpentier CRISPR-Cas9 (2012)", "finding": "Reprogrammed bacterial Cas9 endonuclease with a synthetic single-guide RNA (sgRNA) adjacent to PAM.", "lesson": "Turned adaptive prokaryotic immunity into universal programmable genome engineering."},
]

MOLBIO_LIBRARY: list[dict[str, str]] = [
    {"title": "The Gene: An Intimate History", "author": "Siddhartha Mukherjee", "category": "Genetics History", "why": "Bridges Mendel, Avery, double helix, operons, and modern CRISPR therapeutics cleanly."},
    {"title": "Molecular Biology of the Cell", "author": "Alberts et al.", "category": "Bench Reference", "why": "Gold-standard intuition for electrophoresis, chromatin looping, CRISPR & vesicular sorting."},
    {"title": "The Eighth Day of Creation", "author": "Horace Freeland Judson", "category": "Experimental Logic", "why": "Deep dive into how Avery, Meselson-Stahl, and Jacob-Monod designed airtight experiments."},
    {"title": "A Crack in Creation", "author": "Jennifer Doudna & Samuel Sternberg", "category": "CRISPR & Bioethics", "why": "First-hand science of Cas9 sgRNA/PAM targeting and germline editing guardrails."},
    {"title": "Microbiology Made Ridiculously Simple", "author": "Gladwin & Trattler", "category": "Pre-Med Micro", "why": "Unbeatable clinical memory maps for Gram+/− walls, viruses & antibiotic mechanisms."},
    {"title": "Thompson & Thompson Genetics in Medicine", "author": "Nussbaum et al.", "category": "Clinical Pedigrees", "why": "Definitive clinical reference on pedigrees, linkage, imprinting & recurrence counseling."},
]

MOLBIO_GLOSSARY: list[dict[str, str]] = [
    {"term": "SDS-PAGE", "category": "Assays", "explanation": "Denaturing polyacrylamide electrophoresis coating proteins in negative charge so smaller MW proteins migrate FASTER toward anode (+)."},
    {"term": "Reducing Agent (β-ME / DTT)", "category": "Assays", "explanation": "Cleaves covalent disulfide bonds (S−S -> 2 −SH) between or within polypeptide chains."},
    {"term": "Western Blot", "category": "Assays", "explanation": "Transfers size-separated SDS-PAGE proteins to membrane for specific antibody detection."},
    {"term": "Southern Blot", "category": "Assays", "explanation": "Hybridizes labeled probes to electrophoresed restriction-digested DNA fragments."},
    {"term": "Northern Blot", "category": "Assays", "explanation": "Detects specific mRNA transcript size and expression abundance across cell samples."},
    {"term": "RT-qPCR", "category": "Molecular", "explanation": "Reverse-transcribes mRNA into cDNA then quantifies real-time amplification cycles (Fold = 2^−ΔΔCt)."},
    {"term": "CRISPR-Cas9", "category": "Genome Editing", "explanation": "RNA-guided endonuclease cutting 3 bp upstream of 5'-NGG-3' PAM; repaired via error-prone NHEJ or templated HDR."},
    {"term": "Sanger Sequencing", "category": "Molecular", "explanation": "Chain-termination DNA sequencing using 2',3'-dideoxynucleotides (ddNTPs) lacking a 3'-OH group."},
    {"term": "Lac Operon", "category": "Gene Regulation", "explanation": "Inducible bacterial sugar operon: maximal ONLY when lactose lifts LacI repressor AND low glucose activates CAP-cAMP."},
    {"term": "Cis vs Trans Factor", "category": "Gene Regulation", "explanation": "Cis elements (promoters, operators, enhancers) affect only genes on the same DNA molecule; trans factors (repressor/TF proteins) diffuse cleanly."},
    {"term": "Histone Acetylation", "category": "Epigenetics", "explanation": "HATs neutralize (+) lysine tails, loosening chromatin into transcriptionally active euchromatin."},
    {"term": "DNA Methylation", "category": "Epigenetics", "explanation": "CpG promoter methylation silences gene transcription long-term and underpins genomic imprinting."},
    {"term": "X-Linked Recessive", "category": "Genetics", "explanation": "Never passes father->son; carrier mothers transmit to 50% of sons; affected father makes 100% carrier daughters."},
    {"term": "Mitochondrial Inheritance", "category": "Genetics", "explanation": "Purely maternal inheritance (~100% kids of affected mother, 0% kids of affected father)."},
    {"term": "Recombination Frequency", "category": "Linkage", "explanation": "Percent crossover recombinants = map distance in centimorgans (1% RF = 1 cM; caps at 50% independent assortment)."},
    {"term": "Penetrance vs Expressivity", "category": "Genetics", "explanation": "Penetrance = % with mutant genotype showing ANY trait; Expressivity = severity range among those affected."},
    {"term": "Epistasis", "category": "Genetics", "explanation": "Alleles at one gene locus mask or modify phenotypic expression of a completely separate locus."},
    {"term": "Gram-Positive Wall", "category": "Microbiology", "explanation": "Thick exposed peptidoglycan + teichoic acids; vulnerable to Penicillin and bulky Vancomycin."},
    {"term": "Gram-Negative Envelope", "category": "Microbiology", "explanation": "Thin periplasmic peptidoglycan shielded by outer LPS Lipid-A membrane + selective porin channels."},
    {"term": "Transformation vs Transduction", "category": "Horizontal Transfer", "explanation": "Transformation takes up naked extracellular DNA; Transduction transfers bacterial DNA inside a bacteriophage virus."},
    {"term": "Bacterial Conjugation", "category": "Horizontal Transfer", "explanation": "F+ pilus copies F plasmid to F−; Hfr integration transfers partial host chromosomal genes sequentially."},
    {"term": "Positive-Sense RNA (+ssRNA)", "category": "Virology", "explanation": "Viral genome reads identically to mRNA—immediately translated by host ribosomes upon entry."},
    {"term": "Negative-Sense RNA (−ssRNA)", "category": "Virology", "explanation": "Antisense RNA template requiring the virion to pack its own RNA-dependent RNA Polymerase (RdRp)."},
    {"term": "Reverse Transcriptase", "category": "Virology", "explanation": "Retroviral enzyme synthesizing dsDNA from viral +ssRNA prior to Integrase host insertion."},
]

MOLBIO_SRS_CARDS: list[dict[str, str]] = [
    {"id": "molbio-srs-01", "unit_id": "mb1-assays", "topic": "SDS-PAGE Reducing vs Non-Reducing", "difficulty": "core", "card_type": "Assays", "front": "A dimer migrates at 100 kDa on Native PAGE and 100 kDa on Non-Reducing SDS, then splits into 50 kDa on Reducing SDS. Conclusion?", "back": "The two 50 kDa subunits are covalently linked by interchain DISULFIDE (S−S) bonds! (If non-reducing SDS already gave 50 kDa, bonds were non-covalent).", "hint": "SDS breaks non-covalent; DTT/β-ME breaks S−S.", "formula_or_smiles": "DTT/β-ME -> cleaves S-S"},
    {"id": "molbio-srs-02", "unit_id": "mb1-assays", "topic": "SNoW DRoP Blots", "difficulty": "easy", "card_type": "Assays", "front": "Match Southern, Northern, and Western blots to their target macromolecules.", "back": "Southern = DNA | Northern = RNA | Western = Protein (SNoW DRoP mnemonic).", "hint": "Vertical column alignment.", "formula_or_smiles": "S-D | N-R | W-P"},
    {"id": "molbio-srs-03", "unit_id": "mb1-assays", "topic": "Size-Exclusion Chromatography", "difficulty": "medium", "card_type": "Assays", "front": "In Size-Exclusion (Gel Filtration) Chromatography, do larger or smaller proteins elute FIRST?", "back": "LARGEST proteins elute FIRST! Tiny molecules get trapped wandering inside porous resin beads while large complexes bypass beads in the void volume.", "hint": "Opposite of gel electrophoresis!", "formula_or_smiles": "SEC: Large First | PAGE: Small Fastest"},
    {"id": "molbio-srs-04", "unit_id": "mb1-assays", "topic": "Ion-Exchange Chromatography", "difficulty": "medium", "card_type": "Assays", "front": "At pH 7.4, which protein binds tightly to an ANION-exchange resin (positively charged beads)?", "back": "Acidic proteins with pI < 7.4 (net NEGATIVE charge at pH 7.4). Basic proteins (pI > 7.4, net +) wash straight through!", "hint": "Anion exchanger grabs anions (−).", "formula_or_smiles": "Bind (+) bead -> need (-) protein (pI < pH)"},
    {"id": "molbio-srs-05", "unit_id": "mb2-pcr-crispr", "topic": "Circular vs Linear Cuts", "difficulty": "easy", "card_type": "Molecular", "front": "If a restriction enzyme makes 3 distinct cuts in (a) a circular plasmid vs (b) a linear PCR amplicon, how many bands appear?", "back": "(a) Circle: 3 bands (k cuts = k fragments). (b) Linear DNA: 4 bands (k cuts = k + 1 fragments).", "hint": "Cut a rubber band once vs a string once.", "formula_or_smiles": "Circle: k | Linear: k + 1"},
    {"id": "molbio-srs-06", "unit_id": "mb2-pcr-crispr", "topic": "RT-qPCR ΔΔCt", "difficulty": "medium", "card_type": "Molecular", "front": "Why does a LOWER Ct value indicate HIGHER initial mRNA expression in RT-qPCR, and how do you convert ΔΔCt = −4?", "back": "More starting cDNA crosses threshold SOONER (lower Ct). Fold change = 2^(−ΔΔCt) = 2^(+4) = 16× higher expression.", "hint": "Exponential doubling per cycle.", "formula_or_smiles": "Fold = 2^(-ddCt)"},
    {"id": "molbio-srs-07", "unit_id": "mb2-pcr-crispr", "topic": "Sanger ddNTP Principle", "difficulty": "core", "card_type": "Molecular", "front": "Why do dideoxynucleotides (ddNTPs) halt DNA Polymerase chain extension in Sanger sequencing?", "back": "ddNTPs lack BOTH a 2'-OH AND a 3'-OH group on ribose/deoxyribose, making phosphodiester attack on the next incoming dNTP impossible.", "hint": "No 3'-OH nucleophile.", "formula_or_smiles": "Missing 3'-OH -> Chain Termination"},
    {"id": "molbio-srs-08", "unit_id": "mb2-pcr-crispr", "topic": "CRISPR PAM & Repair", "difficulty": "core", "card_type": "Genome Edit", "front": "Compare NHEJ vs HDR outcome after Cas9 cleaves next to a 5'-NGG-3' PAM sequence.", "back": "NHEJ joins ends imperfectly with random indels -> frameshift gene knockout. HDR uses a homologous DNA donor template -> precise sequence edit/knock-in.", "hint": "Indel knockout vs Templated repair.", "formula_or_smiles": "PAM 5'-NGG-3' -> DSB -> NHEJ | HDR"},
    {"id": "molbio-srs-09", "unit_id": "mb3-regulation", "topic": "Lac Operon Max Expression", "difficulty": "core", "card_type": "Regulation", "front": "What exact Glucose + Lactose conditions produce MAXIMAL transcription of the E. coli lac operon?", "back": "LOW Glucose (high cAMP -> CAP-cAMP activator binds promoter) AND HIGH Lactose (allolactose releases LacI repressor from operator).", "hint": "Take foot off brake + push gas pedal.", "formula_or_smiles": "Low Glc (CAP+) & High Lac (Repressor-)"},
    {"id": "molbio-srs-10", "unit_id": "mb3-regulation", "topic": "Cis vs Trans Merodiploids", "difficulty": "hard", "card_type": "Regulation", "front": "Why can I+ rescue I− on a second DNA copy (trans), whereas O+ CANNOT rescue O^c on another DNA copy?", "back": "LacI is a diffusible regulatory protein (TRANS-acting); the Operator is a DNA binding site physically coupled only to downstream genes (CIS-acting).", "hint": "Diffusible protein vs DNA address.", "formula_or_smiles": "Protein = Trans | DNA site = Cis"},
    {"id": "molbio-srs-11", "unit_id": "mb3-regulation", "topic": "HAT vs HDAC & Methylation", "difficulty": "easy", "card_type": "Epigenetics", "front": "Contrast Histone Acetylation (HAT) vs Histone Deacetylation (HDAC) & CpG DNA methylation on chromatin state.", "back": "HAT adds acetyl groups neutralizing (+) lysines -> open Euchromatin (+transcription). HDAC & CpG Methylation condense Chromatin -> silent Heterochromatin (−transcription).", "hint": "Acetyl = Activate; Methyl = Mute.", "formula_or_smiles": "HAT -> Open | HDAC/Methyl -> Closed"},
    {"id": "molbio-srs-12", "unit_id": "mb3-regulation", "topic": "RNA Interference (siRNA/miRNA)", "difficulty": "medium", "card_type": "Regulation", "front": "How do miRNA/siRNA complexes silence gene expression post-transcriptionally inside the cytoplasm?", "back": "Loaded onto RISC (Argonaute), complementary strands cleave target mRNA (perfect match, siRNA) or block ribosomal translation & accelerate decay (miRNA).", "hint": "RISC targets cytoplasmic mRNA.", "formula_or_smiles": "dsRNA -> Dicer -> RISC -> mRNA Silence"},
    {"id": "molbio-srs-13", "unit_id": "mb4-pedigrees", "topic": "Pedigree Rule-Out #1", "difficulty": "core", "card_type": "Pedigrees", "front": "If ONE affected father passes a genetic disorder to a biological son, which modes are immediately impossible?", "back": "X-Linked Recessive, X-Linked Dominant, and Mitochondrial (fathers pass ONLY Y chromosome to sons, zero X or cytoplasm).", "hint": "XY -> XY.", "formula_or_smiles": "Father -> Son blocks X & Mito"},
    {"id": "molbio-srs-14", "unit_id": "mb4-pedigrees", "topic": "Pedigree Rule-Out #2", "difficulty": "core", "card_type": "Pedigrees", "front": "How does an affected daughter born to an unaffected father rule out X-Linked Recessive inheritance?", "back": "A female needs TWO mutant X chromosomes (X^a X^a) for X-linked recessive disease—one from her mother and one from her father, who would have to be affected!", "hint": "Father's single X goes to all daughters.", "formula_or_smiles": "Affected Girl + Normal Dad -> NOT XLR"},
    {"id": "molbio-srs-15", "unit_id": "mb4-pedigrees", "topic": "X-Linked Dominant Clues", "difficulty": "medium", "card_type": "Pedigrees", "front": "When an affected father passes a trait to 100% of daughters and 0% of sons, what is the inheritance mode?", "back": "X-Linked Dominant (every daughter gets his single mutant X^A; every son gets his Y).", "hint": "100% daughters, 0% sons.", "formula_or_smiles": "Dad -> 100% F, 0% M = XLD"},
    {"id": "molbio-srs-16", "unit_id": "mb4-pedigrees", "topic": "Linkage Mapping Ceiling", "difficulty": "easy", "card_type": "Genetics", "front": "Two genes on the same chromosome sit 65 cM apart physically. What is the maximum observable recombination frequency between them in a dihybrid testcross?", "back": "50% (double crossovers cancel single exchanges, making distant genes on one chromosome assort ~50% independently like unlinked chromosomes).", "hint": "Double crossover cap.", "formula_or_smiles": "Max Observed RF = 50%"},
    {"id": "molbio-srs-17", "unit_id": "mb5-micro", "topic": "Gram+ vs Gram− Stains", "difficulty": "core", "card_type": "Micro", "front": "Compare the cell envelopes of Gram-Positive vs Gram-Negative bacteria (and which molecule triggers septic shock in Gram−).", "back": "Gram+: thick exposed Peptidoglycan + teichoic acids (stains purple). Gram−: thin periplasmic peptidoglycan + OUTER LPS membrane containing Lipid-A endotoxin (pink safranin).", "hint": "Lipid-A outer armor.", "formula_or_smiles": "Gram+: Thick PG | Gram-: LPS + Thin PG"},
    {"id": "molbio-srs-18", "unit_id": "mb5-micro", "topic": "Vancomycin Gram− Resistance", "difficulty": "medium", "card_type": "Pharmacology", "front": "Why does Vancomycin destroy MRSA (Gram+) yet fail natively against Gram-negative rods like E. coli?", "back": "Bulky glycopeptide (~1,450 Da) cannot squeeze through narrow Gram− outer membrane porins to reach periplasmic D-Ala–D-Ala.", "hint": "Size exclusion at outer membrane.", "formula_or_smiles": "Vancomycin blocked by Gram− LPS porins"},
    {"id": "molbio-srs-19", "unit_id": "mb5-micro", "topic": "Prokaryotic Ribosome Drugs", "difficulty": "easy", "card_type": "Pharmacology", "front": "Use 'Buy AT 30, CCEL at 50' to sort major protein-synthesis antibiotics by ribosomal subunit.", "back": "30S: Aminoglycosides, Tetracyclines | 50S: Chloramphenicol, Clindamycin, Erythromycin (Macrolides), Linezolid.", "hint": "70S = 30S + 50S.", "formula_or_smiles": "AT=30S | CCEL=50S"},
    {"id": "molbio-srs-20", "unit_id": "mb5-micro", "topic": "Bacterial Horizontal Transfer", "difficulty": "core", "card_type": "Micro", "front": "Contrast Transformation, Generalized Transduction, F+ Conjugation, and Hfr Conjugation.", "back": "Transformation: naked extracellular DNA uptake | Transduction: phage packaging error | F+ Conjugation: F plasmid transfer | Hfr Conjugation: integrated F drives linear host chromosomal transfer.", "hint": "Environment vs Virus vs Sex Pilus.", "formula_or_smiles": "Naked DNA | Phage | F+/Hfr Pilus"},
    {"id": "molbio-srs-21", "unit_id": "mb6-virology", "topic": "Positive vs Negative ssRNA", "difficulty": "core", "card_type": "Virology", "front": "Why is naked purified +ssRNA viral genome infectious on transfection while naked −ssRNA genome is NOT?", "back": "+ssRNA immediately acts as mRNA for host ribosomes to build viral RdRp; −ssRNA is unreadable antisense without packaged virion RdRp.", "hint": "Who translates first?", "formula_or_smiles": "+ssRNA = mRNA | -ssRNA needs RdRp"},
    {"id": "molbio-srs-22", "unit_id": "mb6-virology", "topic": "Retrovirus 3 Key Enzymes", "difficulty": "easy", "card_type": "Virology", "front": "List the 3 signature enzymes packaged inside HIV-1 virions and what each drug class blocks.", "back": "1) Reverse Transcriptase (+ssRNA->dsDNA, blocked by NRTIs/NNRTIs), 2) Integrase (splices provirus into host DNA), 3) Protease (cleaves gag-pol maturation).", "hint": "Copy -> Insert -> Mature.", "formula_or_smiles": "RT -> Integrase -> Protease"},
    {"id": "molbio-srs-23", "unit_id": "mb6-virology", "topic": "Lytic vs Lysogenic Phage", "difficulty": "easy", "card_type": "Virology", "front": "Contrast Virulent (Lytic) vs Temperate (Lysogenic) bacteriophages and define Specialized Transduction.", "back": "Lytic replicates immediately and lyses host; Lysogenic integrates quiescently as a prophage until stress excision. Imprecise prophage excision picks up adjacent host genes -> Specialized Transduction.", "hint": "Excision error adjacent to prophage.", "formula_or_smiles": "Prophage sloppy exit -> Specialized"},
    {"id": "molbio-srs-24", "unit_id": "mb6-virology", "topic": "Prion Conformational Autocatalysis", "difficulty": "core", "card_type": "Virology", "front": "How do Prions cause fatal spongiform encephalopathy (CJD) without containing ANY DNA or RNA?", "back": "Misfolded β-sheet-rich PrP^Sc templates normal host α-helical PrP^C proteins to flip into toxic insoluble β-amyloid aggregates.", "hint": "α-helix -> β-sheet protein templating.", "formula_or_smiles": "PrP^C (α) + PrP^Sc (β) -> 2 PrP^Sc"},
]


def get_full_molbio_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "molbio",
        "title": "Molecular Genetics, Lab Methods & Microbiology",
        "subtitle": "SDS-PAGE & Blots, PCR/CRISPR, Pedigrees & Linkage, Operons & Viral/Microbial Mechanisms",
        "units": MOLBIO_UNITS,
        "labs": MOLBIO_GUIDED_LABS,
        "protein_presets": GEL_PROTEIN_PRESETS,
        "dna_presets": DNA_DIGEST_PRESETS,
        "pedigree_cases": [{k: v for k, v in p.items() if k != "correct_pattern"} | {"correct_pattern": p["correct_pattern"]} for p in PEDIGREE_CASES],
        "organisms": MICROBE_ORGANISMS,
        "drugs": ANTIMICROBIAL_AGENTS,
        "quiz_questions": [{k: v for k, v in q.items() if k != "correct_index"} for q in MOLBIO_QUIZ_QUESTIONS],
        "rubric_challenges": MOLBIO_RUBRIC_CHALLENGES,
        "srs_cards": MOLBIO_SRS_CARDS,
        "assays": MOLBIO_ASSAYS,
        "drug_targets": MOLBIO_DRUG_TARGETS,
        "landmarks": MOLBIO_LANDMARKS,
        "library": MOLBIO_LIBRARY,
        "glossary": MOLBIO_GLOSSARY,
    }
