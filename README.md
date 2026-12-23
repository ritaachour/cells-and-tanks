# Public datasets that pair microbial cell measurements with tank data

We've been collecting public datasets where researchers measured cells and recorded the culture conditions in the same experiment. Sets that have no tank or culture data are indicated too. The data can be hard to piece together sometimes, so we tried to fix that.

We're sharing the list because more people are building virtual cells (computer models that predict how cells behave) and trying to reproduce each other's results. We think one of the most useful tests for these models is whether they can predict what happens at larger scales, for example in biofermentation tanks :) The [map](https://ritaachour.github.io/cells-and-tanks/map/) shows where public datasets sit across organisms and scales, from flask to plant, and where the gaps are.

Human and mouse cell data took this path first. Labs pooled single-cell data in places like CZ CELLxGENE, and scGPT was trained on more than 33 million cells from that collection ([Nature Methods, 2024](https://www.nature.com/articles/s41592-024-02201-0)). Data on microbes in tanks is scattered across papers and repositories, with no common list of what exists or what each set can be used for.

For each dataset, we describe what it contains and what it's good for. We note what changed in the experiment, what was measured, whether the cell and tank data share a timeline, and whether the study included a control. Check the files before building on a dataset. We've flagged the records that didn't load.

If you have a dataset like this or know of one we missed, we'd like to add it. The gaps are listed below, and you can [submit a link through the dataset form](#add-yours). The same list is in [`datasets.csv`](datasets.csv).

To hear when new datasets are added, follow the [RSS feed](https://ritaachour.github.io/cells-and-tanks/feed.xml).

## What the list covers

[![Map of public datasets by organism and scale](assets/map.png)](https://ritaachour.github.io/cells-and-tanks/map/)

| Organism | Single cell | Gene activity | Proteins or metabolites | Community sequencing | Tank side only | Pilot or plant scale | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bacteria | 1 | 13 | 12 | 0 | 2 | 1 | 25 |
| Yeasts | 3 | 11 | 5 | 1 | 5 | 4 | 21 |
| Filamentous fungi | 1 | 5 | 0 | 0 | 0 | 0 | 6 |
| Mixed communities | 7 | 3 | 3 | 23 | 0 | 8 | 23 |
| Microalgae | 0 | 0 | 2 | 0 | 1 | 3 | 3 |
| Multi-organism | 5 | 0 | 1 | 0 | 1 | 0 | 6 |

## Where we started: public runs with the tank's readings

### *Pseudomonas putida* in continuous culture with benzoate (Sehrt 2026, Delvigne lab)

- **What it is:** Continuous bioreactor runs of *Pseudomonas putida* KT2440 with fluorescent reporters under benzoate exposure, with automated flow cytometry every 10 to 15 minutes (Segregostat), from a paper on population collapse.
- **Good for:** Looking at how a population reacts to repeated benzoate pulses, with cells measured every 10 to 15 minutes.

Paper: Sehrt et al., mSystems 2026, [doi:10.1128/msystems.00768-26](https://doi.org/10.1128/msystems.00768-26). Data (open, CC BY 4.0): https://zenodo.org/records/24502745

### Brewing yeast cultivations with inline and offline data

- **What it is:** 52 batch cultivations from 16 experiments (12 at 0.7 L with four parallel reactors each, 4 single runs at 10 L) of *Saccharomyces cerevisiae* and *S. pastorianus* over 72 to 76 hours, measuring inline dielectric signals and offline viability alongside 30 online variables every 30 seconds and 13 offline variables.
- **Good for:** A clean, time-aligned set of tank readings across many runs with different settings.

Data: https://zenodo.org/records/19690248

### *E. coli* scale-down fed-batches with RNA-seq (Bafna-Rührer 2024, glucose oscillations)

- **What it is:** Ambr 250 fed-batch runs of 6 *Escherichia coli* strains (wild type and 5 regulator knockouts, in triplicate) under constant feed and repeated glucose oscillations, measuring 44 RNA-seq snapshots alongside full reactor logs. The fermentation data is on GitHub; the Zenodo copy is restricted.
- **Good for:** Matching a gene-activity snapshot to the full reactor log of the same run.

Data: https://github.com/jonruh/Effects-of-glucose-oscillations-on-E.-coli

### *E. coli* with glucose and oxygen oscillations (Bafna-Rührer 2024, second study)

- **What it is:** 12 Ambr 250 fed-batch runs of *E. coli* (3 per arm: control, glucose oscillation, oxygen oscillation and both, every 10 minutes), measuring 18 RNA-seq samples across feast and famine phases alongside online reactor readings.
- **Good for:** A second, similar set to test whether what you learned on the first one carries over.

Data: https://doi.org/10.5281/zenodo.10642598

### *E. coli* in a stirred tank plus plug-flow loop (Löffler 2016, Simen 2017, Takors lab)

- **What it is:** Scale-down stirred-tank plus plug-flow chemostat runs of *E. coli* under glucose limitation (Löffler 2016) and ammonia limitation (Simen 2017), measuring RNA-seq time courses (98 and 59 samples) across tank zones. We found no deposited reactor logs.
- **Good for:** Seeing how gene activity changes over 28 hours when cells cycle through different zones of a tank.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE90743

## Flow cytometry next to process data

### Biogas reactor fed glycolate for 526 days (Günther 2018)

- **What it is:** One 3.5 L continuous biogas reactor fed glycolate over 526 days with two breakdowns, measuring 178 DAPI flow cytometry fingerprints and 16 16S runs alongside daily biogas and process data.
- **Good for:** A long series with real failures and the cytometry data in the same table as the process data.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB27800

### Chain-elongation reactor, 241 days (Lambrecht 2019)

- **What it is:** One continuous chain-elongation reactor over 241 days and eight pH stages, measuring 89 flow cytometry time points and 27 16S runs alongside caproate and caprylate production. The cytometry gate abundances are a table in the paper's PDF supplement (Table S10). The FlowRepository record opens at http://flowrepository.org/id/FR-FCM-ZYL3, but not over https, because its certificate has expired (checked 8 Dec 2026).
- **Good for:** Seeing how a microbial community's cytometry fingerprint tracks product formation as pH changes.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA504543

### Wastewater community hit with fosfomycin, 672 hours

- **What it is:** One 1 L continuous wastewater bioreactor over 672 hours treated with fosfomycin and spiked with GFP-tagged *P. putida* at 432 and 529 hours, measuring 28 flow cytometry samples and 6 16S runs alongside pH, OD, cell number, COD and antibiotic levels.
- **Good for:** Watching a community respond to an antibiotic over four weeks.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA745084

### Mock community, then a wastewater community, with pH and temperature pulses, 435 hours

- **What it is:** One continuous bioreactor over 435 hours (mock community for 216 hours, then wastewater community for 219 hours) with pH and temperature pulses and an invader, measuring gated flow cytometry and 35 16S runs of sorted gates alongside reactor variables.
- **Good for:** A test bed for early-warning ideas, since the community's stability is the outcome.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5770544

### ReacSight: eight parallel yeast cultures with cytometry every 2 hours

- **What it is:** Eight parallel continuous micro-cultures of *S. cerevisiae* (plus an *E. coli* isolate) under automated control, measuring online flow cytometry every 2 hours alongside culture density and control inputs.
- **Good for:** Dense cell measurements from many cultures run at once.

Data: https://zenodo.org/records/4776009

### Online cytometry every 12 minutes in chemostats and Segregostats (Henrion 2023, Delvigne lab)

- **What it is:** Continuous cultures of fluorescent reporter strains of *E. coli*, *S. cerevisiae* and *B. subtilis*, run as chemostats and as Segregostats, with automated flow cytometry every 12 minutes. The paper reports two biological replicates per system.
- **Good for:** Seeing how subpopulations appear and disappear over time.

Paper: Henrion et al., Nature Communications 2023, [doi:10.1038/s41467-023-41917-z](https://doi.org/10.1038/s41467-023-41917-z). Data (CC BY 4.0): the Source Data file with the paper.

### *E. coli* and yeast chemostats with glucose pulses

- **What it is:** 15 glucose-limited chemostat runs of *S. cerevisiae* and *E. coli* perturbed with glucose pulses, measuring flow cytometry distribution summaries alongside dissolved oxygen, off-gas and pH.
- **Good for:** One of the few sets with cytometry and the usual tank sensors in the same runs.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2019.00187/full

### Segregostat and scale-down reactors with cytometry every 12 minutes (Delvenne 2026, Delvigne lab)

- **What it is:** 1 L lab-scale and two-compartment scale-down bioreactor runs of *E. coli* and *S. cerevisiae* carrying stress reporters, with and without Segregostat glucose pulses, measuring online flow cytometry every 12 minutes alongside reactor logs.
- **Good for:** Seeing how a population's stress response holds up when cells cycle through uneven zones.

Paper: Delvenne et al., Microbial Biotechnology 2026, [doi:10.1111/1751-7915.70329](https://doi.org/10.1111/1751-7915.70329). Data (open, CC BY 4.0): https://zenodo.org/records/17453611

### Six connected reactors with a wastewater community, 110 days (Li 2022)

- **What it is:** Six connected continuous bioreactors (five in parallel and one shared pool) running a wastewater community for 110 days, with the flow between them raised in steps, measuring 448 flow cytometry samples and 16S sequencing alongside COD, ammonium and phosphate removal and biomass.
- **Good for:** Watching five communities that started the same drift apart, then line up once they're connected.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC9169928

### Six connected reactors with a wastewater community, 318 days (Gao 2026)

- **What it is:** Six connected continuous bioreactors (five in parallel and one shared pool) running a wastewater community over 318 days in three rounds, with the flow between them switched on and off and new strains added, measuring 1,226 flow cytometry samples and 56 metagenomes alongside pH, OD, conductivity, oxygen and nutrient removal. The first 110 days (round 1) come from the Li 2022 dataset in this list (Six connected reactors with a wastewater community, 110 days).
- **Good for:** Extends the Li 2022 110-day series to 318 days for checking whether connected communities resist newcomers and return to an earlier state.

Data: https://zenodo.org/records/24311917

## Yeasts

### Yeast secretion platform, eight parallel turbidostats (Sosa-Carrillo 2023)

- **What it is:** Eight parallel 20 mL turbidostat runs of *S. cerevisiae* strains expressing six secreted proteins, measuring flow cytometry every 45 minutes alongside end-of-run secreted protein levels.
- **Good for:** Pairing a stress response inside the cell with how much protein comes out.

Data: https://zenodo.org/records/7418639

### Two Brazilian sugarcane ethanol plants (Lino 2024)

- **What it is:** Two full-scale Brazilian sugarcane ethanol plants sampled on three dates across the 2017 season, measuring 56 shotgun metagenomes alongside ethanol yield, acidity, yeast viability and cell counts.
- **Good for:** A rare look at a real industrial yeast fermentation and the bacteria living in it.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB33675

### 258 yeast and bacteria ethanol fermentations (Lino 2021)

- **What it is:** 258 plate-scale batch fermentations of industrial ethanol *S. cerevisiae* combined with six contaminant bacteria, measuring flow cytometry species counts alongside ethanol yield.
- **Good for:** Seeing which contaminant combinations hurt ethanol yield.

Data: https://doi.org/10.1038/s41467-021-21844-7

### *Rhodotorula toruloides* under nitrogen limitation (multi-omics)

- **What it is:** 50 mL shake-flask batch cultures of *Rhodotorula toruloides* NBRC 0880 under nitrogen-rich and nitrogen-limited conditions (in triplicate), measuring proteome, redox and phosphorylation PTMs and lipid profiles at 24, 48 and 72 hours alongside biomass and lipid yield.
- **Good for:** A deep look at how an oil-making yeast rewires itself when nitrogen runs out.

Data: https://doi.org/10.25584/3367537

### *Yarrowia lipolytica* 20 L fed-batch (transcriptome time course)

- **What it is:** One 20 L fed-batch run of *Yarrowia lipolytica* across the switch from growth to lipid accumulation, measuring an 11-point microarray transcriptome time course alongside lipid, citrate and biomass curves.
- **Good for:** Seeing gene activity in a larger tank as cells change what they do.

Data: https://omicsdi.org/dataset/biostudies-arrayexpress/E-GEOD-29046

### *Yarrowia lipolytica* at pH 2, 4 and 6 (Zhang 2019)

- **What it is:** 450 mL bioreactor runs of *Yarrowia lipolytica* W29 grown at pH 5 for 17 hours, then moved to pH 2, 4 or 6 (in triplicate), measuring RNA-seq after 50 hours at the set pH alongside glucose, growth and citric acid over 96 hours and end-point lipids.
- **Good for:** Seeing how pH moves a yeast between making citric acid and making lipids.

Data: https://databank.illinois.edu/datasets/IDB-1819918

### TU Delft yeast chemostat compendium (170 arrays, 55 conditions)

- **What it is:** Chemostat runs of *S. cerevisiae* CEN.PK113-7D across 55 steady-state conditions, measuring 170 microarrays alongside full cultivation parameters.
- **Good for:** A many-condition expression set for one lab strain.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE11452

### INRAE wine fermentation design (15 runs)

- **What it is:** 15 batch wine fermentations of *S. cerevisiae* EC1118 in a Box-Behnken design over nitrogen addition and temperature, measuring online CO2 and online headspace GC-MS volatiles alongside fermentation kinetics.
- **Good for:** Matching off-gas readings to a designed set of conditions.

Data: https://doi.org/10.57745/MUFRM9

### Wine yeast phenomics (Peltier 2018)

- **What it is:** Batch fermentations of 35 *S. cerevisiae* wine strains across 5 grape musts plus a micro-oxygenation arm, measuring starting cell counts alongside CO2 weight-loss kinetics and end chemistry.
- **Good for:** Many strains in many conditions, so you can see how strain and environment combine.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5774694

### Anaerobic yeast ethanol, batch vs glucose-controlled fed-batch (Liu 2026)

- **What it is:** Anaerobic 5 L bioreactor runs (3 L working volume) of *S. cerevisiae* CEN.PK 113-7D in batch (starting at 285 g/L glucose) and Raman-fed fed-batch (glucose held at 30 g/L), measuring 12 RNA-seq samples and proteomics at 7 h and 25 h (3 replicates each) alongside end-of-run ethanol, glycerol and biomass reported in the paper. The glucose-controlled strategy was also run at 50 L, without omics samples.
- **Good for:** Comparing cell state under two feeding regimes at two growth phases, with a clear difference in ethanol outcome.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1335294

### Progesterone yeast in a high-cell-density fed-batch, 5 L time course

- **What it is:** High-cell-density fed-batch fermentation of the engineered *S. cerevisiae* BY4742 strain PG-PANC-AC (which makes progesterone) in a 5 L bioreactor (1.8 L working volume), measuring 12 RNA-seq samples at 30, 60, 90 and 156 h (3 replicates each).
- **Good for:** Following gene activity over one high-cell-density fed-batch as the strain makes progesterone.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE308919

## *Komagataella phaffii* (*Pichia pastoris*)

### Protein burden in chemostats (6 strains)

- **What it is:** BioLector microplate and chemostat runs of 6 *Komagataella phaffii* strains expressing insulin precursor or Mambalgin-1, measuring 36 RNA-seq runs, intracellular proteomes and secretomes at 60 and 90 hours alongside growth and relative product abundance.
- **Good for:** Seeing what making a foreign protein costs the cell.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1144800

### Retentostat time courses of a VHH-secreting strain (Rebnegger)

- **What it is:** 1.4 L retentostat runs and reference chemostats (growth rate 0.1 per hour) of a VHH-secreting *K. phaffii* strain, measuring 24 RNA-seq samples, lipid profiles and viability alongside nanobody titre.
- **Good for:** Cells at near-zero growth, where protein production per cell can be tracked over time.

Data: https://doi.org/10.5281/zenodo.10148579

### Oxygen-limited chemostats with redox sensors

- **What it is:** Four 1 L to 1.8 L chemostats of *K. phaffii* carrying organelle roGFP redox sensors shifted from 30% dissolved oxygen to oxygen limitation, measuring 16 transcriptomes and proteomes alongside redox sensor readouts and productivity.
- **Good for:** A look at cell redox state during a shift in oxygen.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE277464

### Eight fed-batches with dielectric spectroscopy

- **What it is:** Eight fed-batch runs of *K. phaffii* expressing two hepatitis B antigens, measuring 17-frequency in-tank dielectric permittivity alongside conductivity, stirrer speed and feed, base and antifoam pump logs.
- **Good for:** Process logs paired with a live-biomass probe across eight runs.

Data: https://doi.org/10.5281/zenodo.14264619

### Nine clones with one copy of the same gene

- **What it is:** Shake-flask cultures (250 mL baffled flasks, 24 h on methanol) of nine single-copy *K. phaffii* clones producing human serum albumin at different rates, measuring microarray transcriptomes alongside clone-level productivity.
- **Good for:** The productivity spread comes from the clone, so you can look for what explains it.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-MTAB-5124

### 10,000 L industrial phytase fed-batch

- **What it is:** One 10,000 L industrial fed-batch run of phytase-producing *K. phaffii*, measuring 13 RNA-seq time points alongside growth rate, biomass and enzyme activity.
- **Good for:** One of the few public views of gene activity at 10,000 L.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE142326

### Growth rate and limitation vs cell composition (*K. phaffii* and *Cupriavidus necator*)

- **What it is:** Continuous bioreactor runs of *K. phaffii* and *Cupriavidus necator* across three nutrient limitation regimes, measuring proteomics and flow cytometry alongside growth rate and cell composition.
- **Good for:** Seeing how cell composition shifts with growth rate.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD041491

### Raw flow cytometry of *K. phaffii* across pH and buffers

- **What it is:** Bench buffer assays of *K. phaffii* X33 across ICP (pH 3 to 6) and MOPS (pH 4 to 7) in triplicate with unstained controls, measuring 96 raw two-channel flow cytometry files for replicative age (mCherry) and viability (CFDA).
- **Good for:** One of the few raw cytometry sets for this yeast, with real single-cell structure.

Data: https://doi.org/10.5281/zenodo.20157668

### 19 high-density fed-batches of three yeasts with an online optical signal

- **What it is:** 19 high-density fed-batch runs of *Pichia pastoris*, *Yarrowia lipolytica* and *Kluyveromyces marxianus*, measuring 173 paired points of online OD860 alongside offline biomass.
- **Good for:** A clean multi-batch set for testing soft sensors (models that infer a hard-to-measure value from easy ones).

Data: https://doi.org/10.5281/zenodo.17540316

### *Pichia pastoris* 40 L fermentation across five process phases

- **What it is:** Three parallel 40 L fermentor runs of *Pichia pastoris* (*Komagataella pastoris*) producing recombinant human serum albumin, measuring 15 microarrays across five process phases (logarithmic growth, end of glycerol feed, adapted to methanol, peak albumin production, end of fermentation) sampled from each fermentor.
- **Good for:** Seeing gene activity at pilot scale across the standard glycerol-to-methanol phases of a Pichia process.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE56873

## *E. coli*

### Phenylalanine-producing *E. coli*, stirred tank vs scale-down

- **What it is:** Three fed-batch runs of phenylalanine-producing *E. coli* comparing a well-mixed stirred tank against a two-compartment scale-down reactor, measuring time-series proteomes alongside titre and process traces.
- **Good for:** Seeing how the proteome changes when cells cycle through uneven zones.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD078680

### 24 designed fed-batches of an industrial *E. coli* process

- **What it is:** 24 designed fed-batch runs of an industrial scFv-producing *E. coli* strain, measuring inclusion-body biophysical spectra alongside process settings, titre, purity and refolding yield.
- **Good for:** A rare set that links process settings to product quality in an industrial-style process.

Data: https://zenodo.org/records/16315733

### Intracellular and extracellular metabolome of succinate runs

- **What it is:** Three bioreactor runs of a succinate-producing *E. coli* strain over 13 time points each, measuring intracellular and extracellular metabolome time courses alongside succinate production.
- **Good for:** A time course of what's inside the cells next to what's in the broth.

Data: https://www.ebi.ac.uk/metabolights/MTBLS6667

### On-line broth metabolomics every 5 minutes

- **What it is:** Three batch succinate fermentations of *E. coli*, measuring roughly 1,160 online broth mass-spectrometry samples every 5 minutes alongside broth chemistry.
- **Good for:** Dense, fast chemistry of the broth.

Data: https://www.ebi.ac.uk/metabolights/MTBLS7889

### Four *E. coli* lineages in 12 batch fermentations (Tanaka 2026)

- **What it is:** 12 jar-fermenter batch runs across four *E. coli* lineages (K-12, B, W and C), measuring time-resolved intracellular and extracellular metabolomes alongside cultivation variables.
- **Good for:** Comparing how different lineages handle the same conditions.

Data: https://doi.org/10.1021/acs.analchem.6c01820

### Bioprocess Atlas, 171 published runs across six organisms

- **What it is:** Compilation of 171 published bioreactor runs across 8 datasets and six organisms (*E. coli*, *B. subtilis*, two *Saccharomyces* species, *K. phaffii* and CHO cells), harmonising run observations, phenotypes and contrasts. The code is MIT licensed, and each source dataset keeps its own licence.
- **Good for:** A shared schema and a map of what's already published.

Data: https://zenodo.org/records/24287599

### Engineered *E. coli* making isopentenol and limonene

- **What it is:** Batch cultures of 6 engineered *E. coli* strains producing isopentenol or limonene across 7 time points, measuring time-series proteomics and metabolomics alongside product titres. The repo licence allows non-commercial research use only.
- **Good for:** A design-build-test example with cell state and production side by side.

Data: https://github.com/JBEI/KineticLearning

## Other bacteria that make things

### *Zymomonas mobilis* 2,3-butanediol campaign (NREL)

- **What it is:** 194 bench and pilot fermentations of engineered *Zymomonas mobilis* making 2,3-butanediol, measuring at-line and in-line near-infrared spectra alongside per-sample HPLC chemistry. The data are on the NLR Data Catalog (formerly NREL, checked 20 Dec 2026): https://data.nlr.gov/submissions/285; the analysis code, which is not the data, is at https://github.com/NatLabRockies/nirbdoms.
- **Good for:** A large set pairing spectra with measured chemistry.

Data: https://doi.org/10.7799/2572585

### *Clostridium autoethanogenum* growth-rate chemostats

- **What it is:** 23 steady-state gas chemostats of *Clostridium autoethanogenum* grown on CO or syngas across dilution rates, measuring RNA-seq on 20 steady states alongside gas uptake and product rates.
- **Good for:** Seeing how a gas-fermenting bacterium's gene activity changes with growth rate.

Data: https://www.omicsdi.org/dataset/geo/GSE196640

### *C. autoethanogenum* ATP homeostasis chemostats

- **What it is:** Gas chemostats of *C. autoethanogenum* at four steady-state biomass levels across gas-liquid transfer settings, measuring 12 transcriptomes alongside physiology data.
- **Good for:** A look at what happens near a metabolic limit.

Data: https://www.omicsdi.org/dataset/geo/GSE90792

### *C. autoethanogenum* on CO, high-H2 CO and syngas

- **What it is:** 24 steady-state gas chemostats of *C. autoethanogenum* grown on CO, high-H2 CO and syngas, measuring DIA proteomics (on ~12 steady states) and intracellular metabolomics alongside per-culture rates.
- **Good for:** Proteome plus metabolites across three gas mixes.

Data: https://link.springer.com/doi/10.1186/s13068-018-1052-9

### *C. autoethanogenum* evolved on gas, with washout events

- **What it is:** 11 gas chemostat runs of parental and evolved *C. autoethanogenum* lineages pushed to dilution-rate limits, measuring DIA proteomics and metabolomics alongside dilution rates and two washout events.
- **Good for:** A small set with real washout events (the culture failing to hold).

Data: https://www.omicsdi.org/dataset/pride/PXD048075

### *C. autoethanogenum* reverse-engineered mutants

- **What it is:** 15 syngas chemostat steady states across five parental and reverse-engineered *C. autoethanogenum* mutants, measuring DIA proteomics alongside per-run flux rates.
- **Good for:** Testing which mutations explain the evolved behaviour.

Data: https://www.omicsdi.org/dataset/pride/PXD062027

### *Lactiplantibacillus plantarum* across 24 to 29 conditions

- **What it is:** 29 pH-controlled 0.5 L batch fermentations of *Lactiplantibacillus plantarum* in a factorial design over temperature, salt, pH, amino acids and oxygen, measuring 56 two-colour microarrays alongside growth rate and maximum OD.
- **Good for:** Mapping fermentation conditions to gene activity.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3389018

### *Lactococcus lactis*, three strains over 12 conditions

- **What it is:** 36 batch fermentations of three *Lactococcus lactis* strains (IL1403, KF147 and SK11) across 12 conditions, measuring 32 transcriptomes for each strain alongside heat and oxidative stress survival.
- **Good for:** Comparing strains under the same conditions.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE72045

### *Clostridium beijerinckii* ABE fermentation time course

- **What it is:** Three batch ABE bioreactor runs of *Clostridium beijerinckii* across 6 time points, measuring RNA-seq alongside solvent and acid curves. The SRA project mixes genome sequencing with RNA-seq runs.
- **Good for:** A within-run gene-activity time course with a solvent outcome.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5975590

### *Bacillus licheniformis* enzyme production fed-batches

- **What it is:** Three industrial-style fed-batch fermentations of a protease-producing *Bacillus licheniformis* strain across five process stages, measuring 20 RNA-seq samples and 2D proteomics alongside protease activity.
- **Good for:** Gene and protein activity over an industrial-style fed-batch.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3878961/

### *C. autoethanogenum* with more hydrogen

- **What it is:** Six gas chemostats of *C. autoethanogenum* under two hydrogen-to-CO gas mixes, measuring global proteomics, lysine-acetylation PTMs and intracellular metabolomics alongside biomass and titres.
- **Good for:** Seeing how extra hydrogen changes the cell's proteins.

Data: https://link.springer.com/10.1186/s13068-024-02554-w

### *C. glutamicum* at three dissolved oxygen levels in 5 L bioreactors

- **What it is:** 5 L bioreactor batches of *C. glutamicum* ATCC 13032 held at 50%, 30% or 0% dissolved oxygen, measuring RNA-seq at 20 h with 3 replicates per level: 9 samples of the wild type (GSE77502) and 9 samples of a strain expressing eGFP (GSE87077).
- **Good for:** Seeing how oxygen level changes gene activity in a 5 L tank, with and without making a foreign protein.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE77502

## Fungi and *Streptomyces*

### *Trichoderma reesei* protein production load (Pakula 2016)

- **What it is:** 18 batch bioreactor runs (0.9 L) of six *Trichoderma reesei* strains (3 protein producers and 3 matched controls), measuring 72 RNA-seq time-course samples alongside oxygen use, biomass and secreted protein tables.
- **Good for:** A well-labelled set of how protein production loads a fungus over time.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA293671

### *Streptomyces coelicolor* fermenter time series

- **What it is:** Five batch fermenter runs of *Streptomyces coelicolor* undergoing phosphate or glutamate depletion, measuring microarray time series alongside cultivation and antibiotic profiles: 55 samples in GEO GSE18489 (Nieselt 2010) and 46 in the companion records GSE30569 and GSE30570 (wild type under glutamate depletion and the glnK deletion mutant, Waldvogel 2011).
- **Good for:** High-resolution gene activity through a nutrient shift.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-GEOD-18489

### *S. coelicolor* M145 vs M1152, 6 batch fermentations

- **What it is:** Six batch fermentations of wild-type *Streptomyces coelicolor* M145 and cluster-deleted M1152, measuring RNA-seq and proteome time series alongside uptake rates and antibiotic curves.
- **Good for:** Seeing what removing gene clusters does to the cell over a run.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE132487

### *Penicillium chrysogenum* designed fed-batches (14 runs)

- **What it is:** 14 designed fed-batch runs of *Penicillium chrysogenum*, measuring per-run flow cytometry cell morphology and viability averages alongside oxygen use and penicillin productivity.
- **Good for:** A designed set with a cytometry readout and production per run. Only run-level values are public (Tables 1 and 2), not time series.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC7020361/

### *P. chrysogenum* penicillin decline in long chemostats

- **What it is:** Long-term ethanol-limited chemostats of *P. chrysogenum* during spontaneous penicillin decline, measuring microarrays at 75, 200, 350 and 500 hours in two runs alongside productivity decline.
- **Good for:** A rare public case of a production decline with gene activity before and after.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE24212

### *T. reesei* Rut-C30 lactose chemostats

- **What it is:** Nine steady-state lactose chemostats of *T. reesei* Rut-C30 across three conditions, measuring microarrays alongside specific protein production rates.
- **Good for:** Linking gene activity to protein production rate.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE30458

### *T. reesei* lactose fed-batches, NG14 vs Rut-C30

- **What it is:** Four lactose fed-batch runs of *T. reesei* NG14 and Rut-C30 (plus a companion feed-mix set), measuring kinetic transcriptomes over the first 24 hours of induction alongside cultivation curves.
- **Good for:** Early gene response after induction in two strains.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC4279801/

### *Streptomyces albidoflavus* nybomycin strains

- **What it is:** Batch cultures of 5 engineered *Streptomyces albidoflavus* nybomycin strains across three time points (growth, early and late production, in triplicate), measuring 45 RNA-seq samples alongside strain titres.
- **Good for:** Seeing how each engineering step changes gene activity over time.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE240471

### Mycoprotein fungus *Fusarium venenatum*, colonial variants

- **What it is:** Commercial continuous fermentation isolates of the mycoprotein fungus *Fusarium venenatum* (colonial variants and wild type), measuring 26 whole genomes and 50 RNA-seq runs alongside variant phenotypes.
- **Good for:** Context on why a commercial fungal fermentation loses output.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1151243

## Mixed communities: biogas digesters and wastewater

### Glycerol-shocked sludge reactors (Krohn 2025)

- **What it is:** Six lab-scale sludge CSTR digesters over 24 weeks with glycerol-overload foaming induced in 3 reactors, measuring 215 16S samples, 16 metagenomes and metabolomics alongside a daily process master table. The repo has no licence file, so ask the authors before reuse.
- **Good for:** Daily gas data next to regular microbial samples through real failures.

Data: https://github.com/Andy-Ball-Lab/j.watres.2025.123548

### Six full-scale biogas reactors in Italy, 18 months (Santinello 2024)

- **What it is:** Six full-scale Italian biogas reactors sampled roughly every two months over 18 months (10 time points), measuring 58 genome-resolved metagenomes (529 rebuilt genomes) alongside operational and chemical tables.
- **Good for:** A rare full-scale set with genomes of the organisms.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1101514

### Swedish commercial biogas plants (Singh 2021)

- **What it is:** 11 full-scale digesters across 6 commercial Swedish biogas plants sampled around disturbances, measuring 391 FTHFS acetogen gene amplicon runs alongside operator process tables.
- **Good for:** Full-scale plants around real disturbances.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA723176

### Sludge digesters with fat, oil and grease shocks

- **What it is:** Three 1.5 L lab-scale sludge digesters: one run for 335 days through 11 fat, oil and grease shocks of three strengths with a recovery after each, and two run for 100 days, each with one moderate or large shock that ended in failure. Measuring 128 16S runs across three BioProjects alongside biogas, methane and organic acid data. The process data are in the papers' figures, not in a table.
- **Good for:** Both failing and non-failing shocks, so you have contrasts.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA803944

### 20 full-scale digesters, monthly for a year

- **What it is:** 20 full-scale farm, biowaste and sewage digesters in Belgium and Luxembourg sampled monthly for one year, measuring 16S OTU profiles alongside per-sample chemistry.
- **Good for:** A baseline of normal swings in healthy plants.

Data: https://doi.org/10.1186/s13068-018-1195-8

### German biogas plant through an ammonia crisis

- **What it is:** One full-scale German biogas plant monitored monthly for 587 days through an ammonia crisis, measuring 16S amplicons and 6 metatranscriptomes alongside per-sample chemistry. The linked BioProject also holds samples from other studies; the ones from this plant are SRS2630618 to SRS2630660, except SRS2630622.
- **Good for:** A long full-scale series through an inhibition event.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA315559

### Two chain-elongation reactors with machine-learning prediction

- **What it is:** Two lab-scale chain-elongation reactors over 59 time points each, measuring 90 16S runs and 114 metagenomes alongside a full process table and a caproate/caprylate random-forest baseline.
- **Good for:** A worked example of predicting productivity from community data.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB38353

### Two chain-elongation reactors with stepped pH

- **What it is:** Two 1 L chain-elongation reactors fed lactate and xylan over 238 days, with pH raised from 5.5 to 6.0 to 6.5 on two different schedules, measuring 136 16S samples (68 per reactor) alongside gas, carboxylates, lactate, xylan and biomass.
- **Good for:** Seeing whether a community shifts the same way when the same pH change comes at a different time.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB39808

### Digesters across 10 doses of ammonia and phenol

- **What it is:** 60 batch anaerobic digesters across ten concentrations each of ammonia (0 to 50 g/L) and phenol (0 to 5 g/L) in triplicate, measuring 96 16S runs over time alongside degradation performance.
- **Good for:** Dose-response across many inhibitor levels.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA450311

### Dairy-manure digesters with a propionic acid shock

- **What it is:** Five 0.5 L semi-continuous dairy-manure digesters over 315 days (2 controls, 3 overloaded with propionic acid), measuring weekly 16S amplicons alongside acidosis and recovery curves.
- **Good for:** A long series with a known failure trigger.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2020.604838/full

### Pilot digesters overfed to acidosis

- **What it is:** Four 100 L pilot digesters (3 overfed with sugar beet pulp to acidosis and recovered, 1 steady control) across 6 sampling periods, measuring 16S OTU profiles alongside daily pH and weekly solids and ammonium.
- **Good for:** A clean failure and recovery in small pilots.

Data: https://link.springer.com/article/10.1186/s13068-015-0309-9

### 80 full-scale digester samples (Germany, Austria, Netherlands)

- **What it is:** 45 full-scale digesters across Germany, Austria and the Netherlands (80 samples from August to December 2021), measuring 16S amplicons alongside full chemistry and operator data.
- **Good for:** A cross-plant snapshot, including industrial wastewater plants.

Data: https://link.springer.com/article/10.1186/s13068-024-02525-1

### 64 Belgian digesters with several readouts (De Vrieze 2021)

- **What it is:** 64 full-scale Belgian digesters at 63 plants (one sample per digester), measuring 16S amplicons, metaproteomics, metabolomics and flow cytometry alongside plant operational metadata.
- **Good for:** Four views of the same sample, including cytometry.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD024788

### Manure reactors with two ammonia shocks

- **What it is:** Three lab-scale manure CSTRs given two ammonia shocks and sampled before and after each shock, measuring 4 time points per reactor alongside inhibition curves. The paper describes metagenomes and metatranscriptomes, while the 24 runs in the linked BioProject are labelled as amplicons.
- **Good for:** Fast response to a shock, in DNA and RNA.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA983118

### Hydrogen-making serum bottles with an invader

- **What it is:** 24 semi-continuous 100 mL hydrogen-producing serum bottles (heat-shocked vs intact inoculum, invaded with *Lactobacillus plantarum* vs controls), measuring 288 16S runs alongside biogas drops and one collapse.
- **Good for:** Diversity and invasion in a controlled setup, with uninvaded controls.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA814689

### Cellulose and xylan enrichment bottles, transfer by transfer

- **What it is:** Serial batch enrichments in 200 mL serum bottles with 100 mL of medium, from three inocula (marshland soil, cow manure, compost with digestate) on two kinds of cellulose and on xylan, measuring 220 16S samples and 8 metagenomes alongside organic acids, alcohols, gas and protein.
- **Good for:** Watching a community settle on one substrate, with genome-scale metabolic models built from the same cultures.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1177406

### Activated-sludge foam community

- **What it is:** One full-scale wastewater plant activated-sludge foam community sampled weekly for 14 months (51 samples) plus 21 samples taken each June from 2012 to 2016, 72 in all, measuring metagenomes, metatranscriptomes (189 SRA runs) and metaproteomes alongside plant sensor data.
- **Good for:** A multi-omic series with plant sensors on an engineered community.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA230567

## Algae

### OSPREY outdoor *Nannochloropsis* ponds, 2020 to 2023

- **What it is:** Outdoor semi-continuous *Nannochloropsis* ponds across three sites from 2020 to 2023, measuring chlorophyll fluorescence alongside biomass productivity and pest treatments. The CSV is in the article's supplement: https://www.mdpi.com/article/10.3390/data9110126/s1
- **Good for:** Years of outdoor data with a simple health signal.

Data: https://doi.org/10.3390/data9110126

### ATP3 outdoor algae raceways at 5 US sites

- **What it is:** Seasonal outdoor microalgae raceway runs across 5 US sites from 2013 to 2015, measuring coarse biomass composition alongside pond operations and harvest productivity. The CSVs are on the NLR Data Catalog (formerly NREL, checked 20 Dec 2026): https://data.nlr.gov/submissions/76. The seven field studies are also on OpenEI: https://openei.org/wiki/ATP3_Data
- **Good for:** Large multi-site outdoor data with state and productivity.

Data: https://doi.org/10.1038/sdata.2018.267

### DISCOVR outdoor algae ponds in Arizona, 2018 to 2021

- **What it is:** Outdoor open ponds at one Arizona site growing seven microalgae strains in seasonal rotation (four yearly files for 2018 to 2021, with earliest records from late 2016), measuring biomass composition (carbohydrate, protein, lipid as FAME, ash) alongside pond water chemistry, weather and harvests. Crashes and contamination are written in the notes column. The linked paper is an overview of the DISCOVR project and does not describe these runs one by one.
- **Good for:** Four years at one site, a follow-on to the ATP3 field studies, with crashes noted.

Data: https://doi.org/10.25984/1866103

## Add yours

If you've got paired cell and tank data, public or shareable under a licence you name, we'd like to add it. What we're looking for most:

- Single-cell or gene-activity data next to the tank's readings on one timeline.
- Pilot and plant scale runs, including runs that went wrong.
- *E. coli*, filamentous fungi and bacteria that make products at scale.
- Runs that include a reference strain or reference condition, so sets can be lined up.

Send a link, not files. If your data isn't in a public repository yet, Zenodo is free and gives you a DOI.

To send it, [open an issue with the form](https://github.com/ritaachour/cells-and-tanks/issues/new/choose), or open a pull request that adds a row to `datasets.csv`. Issues and pull requests are public, so only send what can be public. Fill in what you know and leave the rest blank. We check every submission by hand before it goes on the list.

When a dataset is accepted, its row needs `date_added`: the day it joined the list, written `YYYY-MM-DD`. The site marks recent rows as new on the map and on their cards, and the [RSS feed](feed.xml) reads that column too, so a new row shows up on its own. The form asks for this date. If you open the pull request yourself, set it on the new row, then run `python3 scripts/make_feed.py` to refresh `feed.xml` (the GitHub Action does the same when the CSV changes on main). Leave a date that is already filled in as it is when you only correct a description.

Each dataset has a stable link, `https://ritaachour.github.io/cells-and-tanks/#ds-<dataset_id>`. `dataset_id` is a slug in `datasets.csv` (lowercase letters, numbers, and hyphens). The `#` on a card copies that link. Set `dataset_id` when you add a row, and leave it as it is afterwards.

`paper_citation` is a short citation: authors, year, and the journal or title. `paper_doi` is the DOI alone, without `https://doi.org/`. The card links that DOI. Leave both blank when you have not found a paper, and the card says "See data record". A bioRxiv or preprints.org DOI is labeled Preprint.

## Credit

Every dataset belongs to the people who made it. Each entry links to their record. If you use a set, cite them.

Being listed doesn't mean the authors know about this list or support it.

If you sent a set in, your name goes next to it, if you want it there.

This list was started by Rita and Leonardo at Quorum (https://quorumintelligence.ai). The descriptions are ours and can be wrong. To fix one, or to have your data taken off, [open an issue](https://github.com/ritaachour/cells-and-tanks/issues/new).

The list itself (the descriptions and `datasets.csv`) is shared under [CC BY 4.0](LICENSE). Each dataset keeps its own licence.

## Files

- `datasets.csv`: the list. Columns after `data` (`organism_group`, `scale`, `pilot_or_plant`, `single_cell`, `scale_detail`) feed the map. `scale` is one of flask or plate, bench, pilot, plant or field, not stated. Three more columns describe scale in more detail: `scale_span` (single scale, multi-scale in one set, scale-down (mimics large tanks at bench), no tank data, or not stated), `scale_line` (a name shared by sets that follow one organism or process across scales, blank if none) and `scales_covered` (the scale columns a set spans, separated by semicolons, usually the same as `scale`). Leave them blank on a new row and the map guesses from the text, so check the guess. `date_added` is the day the row joined this list (`YYYY-MM-DD`). The map marks recent rows as new. Set it when you add a row. `dataset_id` is the slug in the card link `#ds-<dataset_id>`. `paper_citation` and `paper_doi` are the paper shown on the card. None of these feed the map.
- `scripts/make_feed.py`: writes `feed.xml` from `datasets.csv`. Each item links to `#ds-<dataset_id>`. Run `python3 scripts/make_feed.py` after you add or change a row.
- `.github/workflows/update-feed.yml`: runs that script when `datasets.csv` changes on main and commits `feed.xml` if it changed.
- `map/index.html`: the map on its own page. It uses the same code as the list page (`site/app.js`) and reads `../datasets.csv`, so it needs no build step.
