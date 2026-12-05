# Public microbial data we've collected

Public datasets where cells were measured next to what the tank was doing: what each is, what it's good for and what's missing.

73 datasets. 14 have single-cell data. 15 come from pilot or plant scale. The data stays where its authors published it. This page only links to it.

The same list is in [`datasets.csv`](datasets.csv), one row per set. Know a set we missed? See [Add yours](#add-yours).

## Why we're sharing this

We've been collecting public datasets where someone measured cells and also logged what the tank was doing. We need them to build a model of how microbes behave in real production tanks, and they're hard to find. The cell data is in one repository, the tank readings are a figure in the paper, and the result is in a PDF.

We're sharing the list because more people are building virtual cells (computer models that predict how a cell behaves) and trying to reproduce each other's models. We think they'd be most useful in real tanks, where someone is trying to make a product.

Human and mouse cell data went this way first. Labs put their single-cell data into shared places like CZ CELLxGENE, and the scGPT model was trained on more than 33 million cells from it (https://www.nature.com/articles/s41592-024-02201-0). Microbes in tanks don't have a shared place yet.

For each set below we wrote what it is, what it's good for and an idea for it. We also noted what was changed in the experiment, what was measured, whether the cell and tank data share a timeline, and whether there's a control. We opened every data record and most of the papers to check these notes, but we've only downloaded some of the files, so check a set before you build on it. A few records didn't load when we checked, and we've said so where that happened.

If you have a dataset like this, or you know one we missed, we'd like to add it. The gaps are in the table below. Send it here: [Add yours](#add-yours).

## What the list covers

| Organism | Single cell | Gene activity | Proteins or metabolites | Community sequencing | Tank side only | Pilot or plant scale | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bacteria | 1 | 12 | 12 | 0 | 2 | 1 | 24 |
| Yeasts | 3 | 7 | 4 | 1 | 5 | 4 | 17 |
| Filamentous fungi | 1 | 5 | 0 | 0 | 0 | 0 | 6 |
| Mixed communities | 5 | 3 | 3 | 19 | 0 | 8 | 19 |
| Microalgae | 0 | 0 | 1 | 0 | 1 | 2 | 2 |
| Multi-organism | 4 | 0 | 1 | 0 | 1 | 0 | 5 |

Number of datasets by biological group and by what was measured in the cells. Each dataset belongs to one organism row (bacteria include *E. coli* and *Streptomyces*; yeasts include *K. phaffii*), and can count in more than one measurement column. Three of the multi-organism sets include *E. coli* and yeast, so *E. coli* has cytometry data, but only there.

- Single-cell data is in 14 of the 73 sets. Only one of them is from a full-scale plant (64 Belgian digesters, one sample each).
- Only 15 sets have pilot or plant scale data. Filamentous fungi have none and bacteria have one (*Zymomonas mobilis*; *E. coli* has none).
- Each set is one study. As far as we can tell, no two were designed to line up with a shared control strain or medium.
- Several sets have a single cell sample per run, which can't show how the cells change during the run.


## Where we started: public runs with the tank's readings

### *Pseudomonas putida* in continuous culture, ULiège and Delvigne lab (Sehrt 2026)

- **What it is:** Continuous bioreactor runs of *Pseudomonas putida* exposed to repeated stressor pulses, measuring raw flow cytometry every 10 to 15 minutes alongside online reactor readings and population collapse.
- **Good for:** Looking at how a population reacts to repeated pulses of a stressor, with cells measured every 10 to 15 minutes.
- **Idea:** Train a model to predict how the cell population shifts after a pulse, then test it on a different run.

Data: https://zenodo.org/records/24502745

### Brewing yeast cultivations with inline and offline data

- **What it is:** 52 batch cultivations (48 at 0.7 L in four parallel reactors, 4 at 10 L) of *Saccharomyces cerevisiae* and *S. pastorianus* over 72 to 76 hours, measuring inline dielectric signals and offline viability alongside 30 online variables every 30 seconds and 13 offline variables.
- **Good for:** A clean, time-aligned set of tank readings across many runs with different settings.
- **Idea:** Predict end-of-run outcomes from the first hours of a run, and see how much transfers from 0.7 L to 10 L.

Data: https://zenodo.org/records/19690248

### *E. coli* scale-down fed-batches with RNA-seq (Bafna-Rührer 2024, glucose oscillations)

- **What it is:** Ambr 250 fed-batch runs of 6 *Escherichia coli* strains (wild type and 5 regulator knockouts, in triplicate) under constant feed and repeated glucose oscillations, measuring 44 RNA-seq snapshots alongside full reactor logs. The fermentation data is on GitHub; the Zenodo copy is restricted.
- **Good for:** Matching a gene-activity snapshot to the full reactor log of the same run.
- **Idea:** Ask whether a model can predict a held-out strain's behaviour under oscillating feed.

Data: https://github.com/jonruh/Effects-of-glucose-oscillations-on-E.-coli

### *E. coli* with glucose and oxygen oscillations (Bafna-Rührer 2024, second study)

- **What it is:** 12 Ambr 250 fed-batch runs of *E. coli* (3 per arm: control, glucose oscillation, oxygen oscillation and both, every 10 minutes), measuring 18 RNA-seq samples across feast and famine phases alongside online reactor readings.
- **Good for:** A second, similar set to test whether what you learned on the first one carries over.
- **Idea:** Train on the first study and test on this one.

Data: https://doi.org/10.5281/zenodo.10642598

### *E. coli* in a stirred tank plus plug-flow loop (Löffler 2016, Simen 2017, Takors lab)

- **What it is:** Scale-down stirred-tank plus plug-flow chemostat runs of *E. coli* under glucose limitation (Löffler 2016) and ammonia limitation (Simen 2017), measuring RNA-seq time courses (98 and 59 samples) across tank zones.
- **Good for:** Seeing how gene activity changes over 28 hours when cells cycle through different zones of a tank.
- **Idea:** Use them as the cell-side half of a pair if you have matching tank data.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE90743

## Flow cytometry next to process data

### Biogas reactor fed glycolate for 526 days (Günther 2018)

- **What it is:** One 3.5 L continuous biogas reactor fed glycolate over 526 days with two breakdowns, measuring 178 DAPI flow cytometry fingerprints and 16 16S runs alongside daily biogas and process data.
- **Good for:** A long series with real failures and the cytometry data in the same table as the process data.
- **Idea:** Check how early the cytometry fingerprint moves before each breakdown, using blocks of time as test sets.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB27800

### Chain-elongation reactor, 241 days (Lambrecht 2019)

- **What it is:** One continuous chain-elongation reactor over 241 days and eight pH stages, measuring 89 flow cytometry time points and 27 16S runs alongside caproate and caprylate production. The FlowRepository page returned an error when we checked.
- **Good for:** Seeing how a microbial community's cytometry fingerprint tracks product formation as pH changes.
- **Idea:** Link fingerprint changes to pH steps, then try to predict product levels from the fingerprint.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA504543

### Wastewater community hit with fosfomycin, 672 hours

- **What it is:** One 1 L continuous wastewater bioreactor over 672 hours treated with fosfomycin and spiked with GFP-tagged *P. putida* at 432 and 529 hours, measuring 28 flow cytometry samples and 6 16S runs alongside pH, OD, cell number, COD and antibiotic levels.
- **Good for:** Watching a community respond to an antibiotic over four weeks.
- **Idea:** Test whether cytometry shows the response before COD does.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA745084

### Mock community, then a wastewater community, with pH and temperature pulses, 435 hours

- **What it is:** One continuous bioreactor over 435 hours (mock community for 216 hours, then wastewater community for 219 hours) with pH and temperature pulses and an invader, measuring gated flow cytometry and 35 16S runs of sorted gates alongside reactor variables.
- **Good for:** A test bed for early-warning ideas, since the community's stability is the outcome.
- **Idea:** Try early-warning signals on the gated cell counts around each pulse.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5770544

### ReacSight: eight parallel yeast cultures with cytometry every 2 hours

- **What it is:** Eight parallel continuous micro-cultures of *S. cerevisiae* (plus an *E. coli* isolate) under automated control, measuring online flow cytometry every 2 hours alongside culture density and control inputs.
- **Good for:** Dense cell measurements from many cultures run at once.
- **Idea:** Use it to train models of how cell populations drift under control.

Data: https://zenodo.org/records/4776009

### Online cytometry every 12 minutes in chemostats and Segregostats (Henrion 2023, Delvigne lab)

- **What it is:** Eight 1 L chemostat and Segregostat runs across four fluorescent reporter systems in *E. coli*, *S. cerevisiae* and *B. subtilis*, measuring online flow cytometry every 12 minutes alongside dilution rates and subpopulation washout.
- **Good for:** Seeing how subpopulations appear and disappear over time.
- **Idea:** Fit population models to the subpopulation traces.

Data: https://www.nature.com/articles/s41467-023-41917-z

### *E. coli* and yeast chemostats with glucose pulses

- **What it is:** 15 glucose-limited chemostat runs of *S. cerevisiae* and *E. coli* perturbed with glucose pulses, measuring flow cytometry distribution summaries alongside dissolved oxygen, off-gas and pH.
- **Good for:** One of the few sets with cytometry and the usual tank sensors in the same runs.
- **Idea:** Test how much the cytometry summaries add on top of the tank sensors, once you have the raw files from other sets.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2019.00187/full

## Yeasts

### Yeast secretion platform, eight parallel turbidostats (Sosa-Carrillo 2023)

- **What it is:** Eight parallel 20 mL turbidostat runs of *S. cerevisiae* strains expressing six secreted proteins, measuring flow cytometry every 45 minutes alongside end-of-run secreted protein levels.
- **Good for:** Pairing a stress response inside the cell with how much protein comes out.
- **Idea:** Predict secretion from the first hours of cytometry, then see if it holds for a protein the model hasn't seen.

Data: https://zenodo.org/records/7418639

### Two Brazilian sugarcane ethanol plants (Lino 2024)

- **What it is:** Two full-scale Brazilian sugarcane ethanol plants sampled on three dates across the 2017 season, measuring 56 shotgun metagenomes alongside ethanol yield, acidity, yeast viability and cell counts.
- **Good for:** A rare look at a real industrial yeast fermentation and the bacteria living in it.
- **Idea:** Test whether contaminant bacteria in the tank explain drops in yield.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB33675

### 258 yeast and bacteria ethanol fermentations (Lino 2021)

- **What it is:** 258 plate-scale batch fermentations of industrial ethanol *S. cerevisiae* combined with six contaminant bacteria, measuring flow cytometry species counts alongside ethanol yield.
- **Good for:** Seeing which contaminant combinations hurt ethanol yield.
- **Idea:** Fit a model of species interactions and check its predictions on a held-out combination.

Data: https://doi.org/10.1038/s41467-021-21844-7

### *Rhodotorula toruloides* under nitrogen limitation (multi-omics)

- **What it is:** 50 mL shake-flask batch cultures of *Rhodotorula toruloides* NBRC 0880 under nitrogen-rich and nitrogen-limited conditions (in triplicate), measuring proteome, redox and phosphorylation PTMs and lipid profiles at 24, 48 and 72 hours alongside biomass and lipid yield.
- **Good for:** A deep look at how an oil-making yeast rewires itself when nitrogen runs out.
- **Idea:** Use it to see which protein-level changes a model has to capture for a lipid producer.

Data: https://doi.org/10.25584/3367537

### *Yarrowia lipolytica* 20 L fed-batch (transcriptome time course)

- **What it is:** One 20 L fed-batch run of *Yarrowia lipolytica* across the switch from growth to lipid accumulation, measuring an 11-point microarray transcriptome time course alongside lipid, citrate and biomass curves.
- **Good for:** Seeing gene activity in a larger tank as cells change what they do.
- **Idea:** Check whether a model trained elsewhere can place these cells on the growth-to-lipid switch.

Data: https://omicsdi.org/dataset/biostudies-arrayexpress/E-GEOD-29046

### TU Delft yeast chemostat compendium (170 arrays, 55 conditions)

- **What it is:** Chemostat runs of *S. cerevisiae* CEN.PK113-7D across 55 steady-state conditions, measuring 170 microarrays alongside full cultivation parameters.
- **Good for:** A many-condition expression set for one lab strain.
- **Idea:** Pretrain a model on how gene activity moves across conditions, then fine-tune on a production set.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE11452

### INRAE wine fermentation design (15 runs)

- **What it is:** 15 batch wine fermentations of *S. cerevisiae* EC1118 in a Box-Behnken design over nitrogen addition and temperature, measuring online CO2 and online headspace GC-MS volatiles alongside fermentation kinetics.
- **Good for:** Matching off-gas readings to a designed set of conditions.
- **Idea:** A small test of predicting fermentation kinetics from off-gas.

Data: https://doi.org/10.57745/MUFRM9

### Wine yeast phenomics (Peltier 2018)

- **What it is:** Batch fermentations of 35 *S. cerevisiae* wine strains across 5 grape musts plus a micro-oxygenation arm, measuring starting cell counts alongside CO2 weight-loss kinetics and end chemistry.
- **Good for:** Many strains in many conditions, so you can see how strain and environment combine.
- **Idea:** Predict a held-out strain's fermentation kinetics.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5774694

## *Komagataella phaffii* (*Pichia pastoris*)

### Protein burden in chemostats (6 strains)

- **What it is:** BioLector microplate and chemostat runs of 6 *Komagataella phaffii* strains expressing insulin precursor or Mambalgin-1, measuring 36 RNA-seq runs, intracellular proteomes and secretomes at 60 and 90 hours alongside growth and relative product abundance.
- **Good for:** Seeing what making a foreign protein costs the cell.
- **Idea:** Test whether burden signatures predict which strains secrete well.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1144800

### Retentostat time courses of a VHH-secreting strain (Rebnegger)

- **What it is:** 1.4 L retentostat runs and reference chemostats (growth rate 0.1 per hour) of a VHH-secreting *K. phaffii* strain, measuring 24 RNA-seq samples, lipid profiles and viability alongside nanobody titre.
- **Good for:** Cells at near-zero growth, where protein production per cell can be tracked over time.
- **Idea:** Build a model that predicts titre per cell from the transcriptome.

Data: https://doi.org/10.5281/zenodo.10148579

### Oxygen-limited chemostats with redox sensors

- **What it is:** Four 1 L to 1.8 L chemostats of *K. phaffii* carrying organelle roGFP redox sensors shifted from 30% dissolved oxygen to oxygen limitation, measuring 16 transcriptomes and proteomes alongside redox sensor readouts and productivity.
- **Good for:** A look at cell redox state during a shift in oxygen.
- **Idea:** Use the redox sensor readouts to teach a model what oxygen stress looks like.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE277464

### Eight fed-batches with dielectric spectroscopy

- **What it is:** Eight fed-batch runs of *K. phaffii* expressing two hepatitis B antigens, measuring 17-frequency in-tank dielectric permittivity alongside conductivity, stirrer speed and feed, base and antifoam pump logs.
- **Good for:** Process logs paired with a live-biomass probe across eight runs.
- **Idea:** Test how far a probe-only model gets at predicting biomass.

Data: https://doi.org/10.5281/zenodo.14264619

### Nine clones with one copy of the same gene

- **What it is:** Plate-scale batch cultures of nine single-copy *K. phaffii* clones producing human serum albumin at different rates, measuring microarray transcriptomes alongside clone-level productivity.
- **Good for:** The productivity spread comes from the clone, so you can look for what explains it.
- **Idea:** A small test of whether transcriptomes separate high and low producers.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-MTAB-5124

### 10,000 L industrial phytase fed-batch

- **What it is:** One 10,000 L industrial fed-batch run of phytase-producing *K. phaffii*, measuring 13 RNA-seq time points alongside growth rate, biomass and enzyme activity.
- **Good for:** One of the few public views of gene activity at 10,000 L.
- **Idea:** Compare cell state at 10,000 L with what small-scale sets show.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE142326

### Growth rate and limitation vs cell composition (*K. phaffii* and *Cupriavidus necator*)

- **What it is:** Continuous bioreactor runs of *K. phaffii* and *Cupriavidus necator* across three nutrient limitation regimes, measuring proteomics and flow cytometry alongside growth rate and cell composition.
- **Good for:** Seeing how cell composition shifts with growth rate.
- **Idea:** Use it to learn how growth rate shows up in the proteome.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD041491

### Raw flow cytometry of *K. phaffii* across pH and buffers

- **What it is:** Bench buffer assays of *K. phaffii* X33 across ICP (pH 3 to 6) and MOPS (pH 4 to 7) in triplicate with unstained controls, measuring 96 raw two-channel flow cytometry files for replicative age (mCherry) and viability (CFDA).
- **Good for:** One of the few raw cytometry sets for this yeast, with real single-cell structure.
- **Idea:** Build a viability and age reader for this yeast.

Data: https://doi.org/10.5281/zenodo.20157668

### 19 high-density fed-batches of three yeasts with an online optical signal

- **What it is:** 19 high-density fed-batch runs of *Pichia pastoris*, *Yarrowia lipolytica* and *Kluyveromyces marxianus*, measuring 173 paired points of online OD860 alongside offline biomass.
- **Good for:** A clean multi-batch set for testing soft sensors (models that infer a hard-to-measure value from easy ones).
- **Idea:** Train a soft sensor on 18 batches and test on the 19th.

Data: https://doi.org/10.5281/zenodo.17540316

## *E. coli*

### Phenylalanine-producing *E. coli*, stirred tank vs scale-down

- **What it is:** Three fed-batch runs of phenylalanine-producing *E. coli* comparing a well-mixed stirred tank against a two-compartment scale-down reactor, measuring time-series proteomes alongside titre and process traces.
- **Good for:** Seeing how the proteome changes when cells cycle through uneven zones.
- **Idea:** Compare the proteome shift with transcriptome shifts in other scale-down sets.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD078680

### 24 designed fed-batches of an industrial *E. coli* process

- **What it is:** 24 designed fed-batch runs of an industrial scFv-producing *E. coli* strain, measuring inclusion-body biophysical spectra alongside process settings, titre, purity and refolding yield.
- **Good for:** A rare set that links process settings to product quality in an industrial-style process.
- **Idea:** Predict titre and purity from process settings and product spectra.

Data: https://zenodo.org/records/16315733

### Intracellular and extracellular metabolome of succinate runs

- **What it is:** Three bioreactor runs of a succinate-producing *E. coli* strain over 13 time points each, measuring intracellular and extracellular metabolome time courses alongside succinate production.
- **Good for:** A time course of what's inside the cells next to what's in the broth.
- **Idea:** Use it to ground a model of cell metabolism over a run.

Data: https://www.ebi.ac.uk/metabolights/MTBLS6667

### On-line broth metabolomics every 5 minutes

- **What it is:** Three batch succinate fermentations of *E. coli*, measuring roughly 1,160 online broth mass-spectrometry samples every 5 minutes alongside broth chemistry.
- **Good for:** Dense, fast chemistry of the broth.
- **Idea:** Model how broth chemistry moves minute by minute.

Data: https://www.ebi.ac.uk/metabolights/MTBLS7889

### Four *E. coli* lineages in 12 batch fermentations (Tanaka 2026)

- **What it is:** 12 jar-fermenter batch runs across four *E. coli* lineages (K-12, B, W and C), measuring time-resolved intracellular and extracellular metabolomes alongside cultivation variables.
- **Good for:** Comparing how different lineages handle the same conditions.
- **Idea:** Check whether a model separates lineages by their metabolite profiles.

Data: https://doi.org/10.1021/acs.analchem.6c01820

### Bioprocess Atlas, 171 published runs across six organisms

- **What it is:** Compilation of 171 published bioreactor runs across 8 datasets and six organisms (*E. coli*, *B. subtilis*, two *Saccharomyces* species, *K. phaffii* and CHO cells), harmonising run observations, phenotypes and contrasts. The GitHub repo has no licence file.
- **Good for:** A shared schema and a map of what's already published.
- **Idea:** Use the schema as a template for how to describe a run.

Data: https://zenodo.org/records/24287599

### Engineered *E. coli* making isopentenol and limonene

- **What it is:** Batch cultures of 6 engineered *E. coli* strains producing isopentenol or limonene across 7 time points, measuring time-series proteomics and metabolomics alongside product titres.
- **Good for:** A design-build-test example with cell state and production side by side.
- **Idea:** Test machine-learning models of pathway behaviour on real omics.

Data: https://github.com/JBEI/KineticLearning

## Other bacteria that make things

### *Zymomonas mobilis* 2,3-butanediol campaign (NREL)

- **What it is:** 194 bench and pilot fermentations of engineered *Zymomonas mobilis* making 2,3-butanediol, measuring at-line and in-line near-infrared spectra alongside per-sample HPLC chemistry. The NREL data catalog returned an error when we checked.
- **Good for:** A large set pairing spectra with measured chemistry.
- **Idea:** Build soft sensors that read chemistry from spectra and test them on held-out runs.

Data: https://doi.org/10.7799/2572585

### *Clostridium autoethanogenum* growth-rate chemostats

- **What it is:** 23 steady-state gas chemostats of *Clostridium autoethanogenum* grown on CO or syngas across dilution rates, measuring RNA-seq on 20 steady states alongside gas uptake and product rates.
- **Good for:** Seeing how a gas-fermenting bacterium's gene activity changes with growth rate.
- **Idea:** Fit growth-rate-dependent gene programs.

Data: https://www.omicsdi.org/dataset/geo/GSE196640

### *C. autoethanogenum* ATP homeostasis chemostats

- **What it is:** Gas chemostats of *C. autoethanogenum* at four steady-state biomass levels across gas-liquid transfer settings, measuring 12 transcriptomes alongside physiology data.
- **Good for:** A look at what happens near a metabolic limit.
- **Idea:** Mark which gene-level changes show up as cells approach the limit.

Data: https://www.omicsdi.org/dataset/geo/GSE90792

### *C. autoethanogenum* on CO, high-H2 CO and syngas

- **What it is:** 24 steady-state gas chemostats of *C. autoethanogenum* grown on CO, high-H2 CO and syngas, measuring DIA proteomics (on ~12 steady states) and intracellular metabolomics alongside per-culture rates.
- **Good for:** Proteome plus metabolites across three gas mixes.
- **Idea:** Learn how gas mix reshapes the proteome.

Data: https://link.springer.com/doi/10.1186/s13068-018-1052-9

### *C. autoethanogenum* evolved on gas, with washout events

- **What it is:** 11 gas chemostat runs of parental and evolved *C. autoethanogenum* lineages pushed to dilution-rate limits, measuring DIA proteomics and metabolomics alongside dilution rates and two washout events.
- **Good for:** A small set with real washout events (the culture failing to hold).
- **Idea:** Compare evolved and parental proteomes to see what adaptation changes.

Data: https://www.omicsdi.org/dataset/pride/PXD048075

### *C. autoethanogenum* reverse-engineered mutants

- **What it is:** 15 syngas chemostat steady states across five parental and reverse-engineered *C. autoethanogenum* mutants, measuring DIA proteomics alongside per-run flux rates.
- **Good for:** Testing which mutations explain the evolved behaviour.
- **Idea:** Check if a model can link a mutation to a proteome change.

Data: https://www.omicsdi.org/dataset/pride/PXD062027

### *Lactiplantibacillus plantarum* across 24 to 29 conditions

- **What it is:** 29 pH-controlled 0.5 L batch fermentations of *Lactiplantibacillus plantarum* in a factorial design over temperature, salt, pH, amino acids and oxygen, measuring 56 two-colour microarrays alongside growth rate and maximum OD.
- **Good for:** Mapping fermentation conditions to gene activity.
- **Idea:** Predict growth from the transcriptome of a held-out condition.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3389018

### *Lactococcus lactis*, three strains over 12 conditions

- **What it is:** 36 batch fermentations of three *Lactococcus lactis* strains (IL1403, KF147 and SK11) across 12 conditions, measuring 32 transcriptomes each for IL1403 and KF147 alongside heat and oxidative stress survival.
- **Good for:** Comparing strains under the same conditions.
- **Idea:** Check whether strain differences show up in gene activity.

Data: https://www.omicsdi.org/dataset/geo/GSE72042

### *Clostridium beijerinckii* ABE fermentation time course

- **What it is:** Three batch ABE bioreactor runs of *Clostridium beijerinckii* across 6 time points, measuring RNA-seq alongside solvent and acid curves. The SRA project mixes genome sequencing with RNA-seq runs.
- **Good for:** A within-run gene-activity time course with a solvent outcome.
- **Idea:** Follow the switch from acids to solvents in gene activity.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5975590

### *Bacillus licheniformis* enzyme production fed-batches

- **What it is:** Three industrial-style fed-batch fermentations of a protease-producing *Bacillus licheniformis* strain across five process stages, measuring 20 RNA-seq samples and 2D proteomics alongside protease activity.
- **Good for:** Gene and protein activity over an industrial-style fed-batch.
- **Idea:** Look for markers of the production phase.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3878961/

### *C. autoethanogenum* with more hydrogen

- **What it is:** Six gas chemostats of *C. autoethanogenum* under two hydrogen-to-CO gas mixes, measuring global proteomics, lysine-acetylation PTMs and intracellular metabolomics alongside biomass and titres.
- **Good for:** Seeing how extra hydrogen changes the cell's proteins.
- **Idea:** Check what changes inside the cell when the outcome doesn't.

Data: https://link.springer.com/10.1186/s13068-024-02554-w

## Fungi and *Streptomyces*

### *Trichoderma reesei* protein production load (Pakula 2016)

- **What it is:** 18 batch bioreactor runs (0.9 L) of six *Trichoderma reesei* strains (3 protein producers and 3 matched controls), measuring 72 RNA-seq time-course samples alongside oxygen use, biomass and secreted protein tables.
- **Good for:** A well-labelled set of how protein production loads a fungus over time.
- **Idea:** Test whether gene activity at 24 h predicts protein at 112 h on a held-out strain.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA293671

### *Streptomyces coelicolor* fermenter time series

- **What it is:** Five batch fermenter runs of *Streptomyces coelicolor* undergoing phosphate or glutamate depletion, measuring ~100 microarray time-series samples alongside cultivation and antibiotic profiles.
- **Good for:** High-resolution gene activity through a nutrient shift.
- **Idea:** Pool with the next entry to see what stays the same across studies.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-GEOD-18489

### *S. coelicolor* M145 vs M1152, 6 batch fermentations

- **What it is:** Six batch fermentations of wild-type *Streptomyces coelicolor* M145 and cluster-deleted M1152, measuring RNA-seq and proteome time series alongside uptake rates and antibiotic curves.
- **Good for:** Seeing what removing gene clusters does to the cell over a run.
- **Idea:** Compare the two strains' regulation to see where the engineered one differs.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE132487

### *Penicillium chrysogenum* designed fed-batches (14 runs)

- **What it is:** 14 designed fed-batch runs of *Penicillium chrysogenum*, measuring per-run flow cytometry cell morphology and viability averages alongside oxygen use and penicillin productivity.
- **Good for:** A designed set with a cytometry readout and production per run.
- **Idea:** Test whether pellet shape predicts productivity.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC7020361/

### *P. chrysogenum* penicillin decline in long chemostats

- **What it is:** Long-term ethanol-limited chemostats of *P. chrysogenum* during spontaneous penicillin decline, measuring microarrays at 75, 200, 350 and 500 hours in two runs alongside productivity decline.
- **Good for:** A rare public case of a production decline with gene activity before and after.
- **Idea:** Look for gene changes that come before the drop.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE24212

### *T. reesei* Rut-C30 lactose chemostats

- **What it is:** Nine steady-state lactose chemostats of *T. reesei* Rut-C30 across three conditions, measuring microarrays alongside specific protein production rates.
- **Good for:** Linking gene activity to protein production rate.
- **Idea:** Fit a simple model from transcriptome to production rate.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE30458

### *T. reesei* lactose fed-batches, NG14 vs Rut-C30

- **What it is:** Four lactose fed-batch runs of *T. reesei* NG14 and Rut-C30 (plus a companion feed-mix set), measuring kinetic transcriptomes over the first 24 hours of induction alongside cultivation curves.
- **Good for:** Early gene response after induction in two strains.
- **Idea:** Check how quickly the two strains separate.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC4279801/

### *Streptomyces albidoflavus* nybomycin strains

- **What it is:** Batch cultures of 5 engineered *Streptomyces albidoflavus* nybomycin strains across three time points (growth, early and late production, in triplicate), measuring 45 RNA-seq samples alongside strain titres.
- **Good for:** Seeing how each engineering step changes gene activity over time.
- **Idea:** Link edits in the strain to changes in the transcriptome.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE240471

### Mycoprotein fungus *Fusarium venenatum*, colonial variants

- **What it is:** Commercial continuous fermentation isolates of the mycoprotein fungus *Fusarium venenatum* (colonial variants and wild type), measuring 26 whole genomes and 50 RNA-seq runs alongside variant phenotypes.
- **Good for:** Context on why a commercial fungal fermentation loses output.
- **Idea:** Use the variants as a reference for what failing cells look like.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1151243

## Mixed communities: biogas digesters and wastewater

### Glycerol-shocked sludge reactors (Krohn 2025)

- **What it is:** Six lab-scale sludge CSTR digesters over 24 weeks with glycerol-overload foaming induced in 3 reactors, measuring 215 16S samples, 16 metagenomes and metabolomics alongside a daily process master table. The repo has no licence file, so ask the authors before reuse.
- **Good for:** Daily gas data next to regular microbial samples through real failures.
- **Idea:** Test whether the community shifts before the foaming starts.

Data: https://github.com/Andy-Ball-Lab/j.watres.2025.123548

### Six full-scale biogas reactors in Italy, 18 months (Santinello 2024)

- **What it is:** Six full-scale Italian biogas reactors sampled roughly every two months over 18 months (10 time points), measuring 58 genome-resolved metagenomes (529 rebuilt genomes) alongside operational and chemical tables.
- **Good for:** A rare full-scale set with genomes of the organisms.
- **Idea:** Link which organisms disappear before the souring.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1101514

### Swedish commercial biogas plants (Singh 2021)

- **What it is:** 11 full-scale digesters across 6 commercial Swedish biogas plants sampled around disturbances, measuring 391 FTHFS acetogen gene amplicon runs alongside operator process tables.
- **Good for:** Full-scale plants around real disturbances.
- **Idea:** Test if the gene's abundance moves before the plant drifts.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA723176

### Sludge digesters with fat, oil and grease shocks

- **What it is:** Three lab-scale sludge digesters given moderate single, large single and repeated fat, oil and grease shocks, measuring 128 16S runs across three BioProjects alongside failing and non-failing shock episodes. The papers are paywalled, so process details come from record titles.
- **Good for:** Both failing and non-failing shocks, so you have contrasts.
- **Idea:** Separate the shocks that fail from those that don't.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA803944

### 20 full-scale digesters, monthly for a year

- **What it is:** 20 full-scale farm, biowaste and sewage digesters in Belgium and Luxembourg sampled monthly for one year, measuring 16S OTU profiles alongside per-sample chemistry.
- **Good for:** A baseline of normal swings in healthy plants.
- **Idea:** Learn what normal variation looks like before looking for alarms.

Data: https://doi.org/10.1186/s13068-018-1195-8

### German biogas plant through an ammonia crisis

- **What it is:** One full-scale German biogas plant monitored monthly for 587 days through an ammonia crisis, measuring 16S amplicons, metagenomes and metatranscriptomes alongside per-sample chemistry. The linked BioProject also holds unrelated rumen and elephant samples.
- **Good for:** A long full-scale series through an inhibition event.
- **Idea:** Look for slow community drift ahead of the crisis.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA301928

### Two chain-elongation reactors with machine-learning prediction

- **What it is:** Two lab-scale chain-elongation reactors over 59 time points each, measuring 90 16S runs and 114 metagenomes alongside a full process table and a caproate/caprylate random-forest baseline.
- **Good for:** A worked example of predicting productivity from community data.
- **Idea:** Reuse the example as a baseline for a better model.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB38353

### Digesters across 10 doses of ammonia and phenol

- **What it is:** 60 batch anaerobic digesters across ten concentrations each of ammonia (0 to 50 g/L) and phenol (0 to 5 g/L) in triplicate, measuring 96 16S runs over time alongside degradation performance.
- **Good for:** Dose-response across many inhibitor levels.
- **Idea:** Test whether the community shows inhibition before performance drops.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA450311

### Dairy-manure digesters with a propionic acid shock

- **What it is:** Five 0.5 L semi-continuous dairy-manure digesters over 315 days (2 controls, 3 overloaded with propionic acid), measuring weekly 16S amplicons alongside acidosis and recovery curves.
- **Good for:** A long series with a known failure trigger.
- **Idea:** Pair with sets that have process data.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2020.604838/full

### Pilot digesters overfed to acidosis

- **What it is:** Four 100 L pilot digesters (3 overfed with sugar beet pulp to acidosis and recovered, 1 steady control) across 6 sampling periods, measuring 16S OTU profiles alongside daily pH and weekly solids and ammonium.
- **Good for:** A clean failure and recovery in small pilots.
- **Idea:** Look at the recovery phase for what comes back first.

Data: https://link.springer.com/article/10.1186/s13068-015-0309-9

### 80 full-scale digester samples (Germany, Austria, Netherlands)

- **What it is:** 45 full-scale digesters across Germany, Austria and the Netherlands (80 samples from August to December 2021), measuring 16S amplicons alongside full chemistry and operator data.
- **Good for:** A cross-plant snapshot, including industrial wastewater plants.
- **Idea:** Use as a prior on what plant types look like.

Data: https://link.springer.com/article/10.1186/s13068-024-02525-1

### 64 Belgian digesters with several readouts (De Vrieze 2021)

- **What it is:** 64 full-scale Belgian digesters at 63 plants (one sample per digester), measuring 16S amplicons, metaproteomics, metabolomics and flow cytometry alongside plant operational metadata.
- **Good for:** Four views of the same sample, including cytometry.
- **Idea:** Test whether cytometry carries the same information as sequencing.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD024788

### Manure reactors with two ammonia shocks

- **What it is:** Three lab-scale manure CSTRs given two ammonia shocks and sampled before and after each shock, measuring 4 time points per reactor alongside inhibition curves. The paper describes metagenomes and metatranscriptomes, while the 24 runs in the linked BioProject are labelled as amplicons.
- **Good for:** Fast response to a shock, in DNA and RNA.
- **Idea:** Compare how fast gene activity moves against how fast the community changes.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA983118

### Hydrogen-making serum bottles with an invader

- **What it is:** 24 semi-continuous 100 mL hydrogen-producing serum bottles (heat-shocked vs intact inoculum, invaded with *Lactobacillus plantarum* vs controls), measuring 288 16S runs alongside biogas drops and one collapse.
- **Good for:** Diversity and invasion in a controlled setup, with uninvaded controls.
- **Idea:** Look at the community's path into the collapse.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA814689

### Activated-sludge foam community

- **What it is:** One full-scale wastewater plant activated-sludge foam community sampled weekly for 14 months plus 5 yearly samples, measuring 189 metagenome and metatranscriptome runs and metaproteomes alongside plant sensor data.
- **Good for:** A multi-omic series with plant sensors on an engineered community.
- **Idea:** Try forecasting community change from the sensors and omics together.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA230567

## Algae

### OSPREY outdoor *Nannochloropsis* ponds, 2020 to 2023

- **What it is:** Outdoor semi-continuous *Nannochloropsis* ponds across three sites from 2020 to 2023, measuring chlorophyll fluorescence alongside biomass productivity and pest treatments. The publisher blocked our fetch of the CSV.
- **Good for:** Years of outdoor data with a simple health signal.
- **Idea:** Test early-warning ideas on a messy real-world series.

Data: https://doi.org/10.3390/data9110126

### ATP3 outdoor algae raceways at 5 US sites

- **What it is:** Seasonal outdoor microalgae raceway runs across 5 US sites from 2013 to 2015, measuring coarse biomass composition alongside pond operations and harvest productivity. The NREL data catalog returned an error when we checked.
- **Good for:** Large multi-site outdoor data with state and productivity.
- **Idea:** See how much a model gains beyond season and site.

Data: https://doi.org/10.1038/sdata.2018.267

## Add yours

If you've got paired cell and tank data, public or shareable under a licence you name, we'd like to add it. What we're looking for most:

- Single-cell or gene-activity data next to the tank's readings on one timeline.
- Pilot and plant scale runs, including runs that went wrong.
- *E. coli*, filamentous fungi and bacteria that make products at scale.
- Runs that include a reference strain or reference condition, so sets can be lined up.

Send a link, not files. If your data isn't in a public repository yet, Zenodo is free and gives you a DOI.

To send it, [open an issue with the form](https://github.com/ritaachour/cells-and-tanks/issues/new/choose), or open a pull request that adds a row to `datasets.csv`. Issues and pull requests are public, so only send what can be public. Fill in what you know and leave the rest blank. We check every submission by hand before it goes on the list.

## Credit

Every dataset belongs to the people who made it. Each entry links to their record. If you use a set, cite them.

Being listed doesn't mean the authors know about this list or support it.

If you sent a set in, your name goes next to it, if you want it there.

This list was started by Rita and Leonardo at Quorum (https://quorumintelligence.ai). The descriptions are ours and can be wrong. To fix one, or to have your data taken off, [open an issue](https://github.com/ritaachour/cells-and-tanks/issues/new).

The list itself (the descriptions and `datasets.csv`) is shared under [CC BY 4.0](LICENSE). Each dataset keeps its own licence.
