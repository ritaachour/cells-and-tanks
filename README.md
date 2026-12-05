# Public microbial data we've collected

Public datasets where cells were measured next to what the tank was doing: what each is, what it's good for, what it can't do, and what's missing.

73 datasets. 14 have single-cell data. 15 come from pilot or plant scale. The data stays where its authors published it. This page only links to it.

The same list is in [`datasets.csv`](datasets.csv), one row per set. Know a set I missed? See [Add yours](#add-yours).

## Why I'm sharing this

I've been collecting public datasets where someone measured cells and also logged what the tank was doing. I need them to build a model of how microbes behave in real production tanks, and they're hard to find. The cell data is in one repository, the tank readings are a figure in the paper, and the result is in a PDF.

I'm sharing the list because more people are building virtual cells (computer models that predict how a cell behaves) and trying to reproduce each other's models. I think they'd be most useful in real tanks, where someone is trying to make a product.

Human and mouse cell data went this way first. Labs put their single-cell data into shared places like CZ CELLxGENE, and the scGPT model was trained on more than 33 million cells from it (https://www.nature.com/articles/s41592-024-02201-0). Microbes in tanks don't have a shared place yet.

For each set below I wrote what it is, what it's good for, what it can't do, and an idea for it. I also noted what was changed in the experiment, what was measured, whether the cell and tank data share a timeline, and whether there's a control. A recent Nature Methods comment from Goodarzi asks for that kind of structure: shared controls, standard metadata and overlapping coverage (https://www.nature.com/articles/s41592-026-03356-8). I opened every data record and most of the papers to check these notes, but I've only downloaded some of the files, so check a set before you build on it. A few records didn't load when I checked, and I've said so where that happened.

If you have a dataset like this, or you know one I missed, I'd like to add it. The gaps are in the table below. Send it here: [Add yours](#add-yours).

## What the list covers

| Organism | Single cell | Gene activity | Proteins or metabolites | Community sequencing | Tank side only | Pilot or plant scale | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Yeasts | 2 | 2 | 1 | 1 | 3 | 3 | 9 |
| *K. phaffii* | 2 | 5 | 4 | 0 | 2 | 1 | 9 |
| *E. coli* | 0 | 3 | 5 | 0 | 2 | 0 | 10 |
| Other bacteria | 1 | 6 | 6 | 0 | 1 | 1 | 12 |
| Fungi and *Streptomyces* | 1 | 8 | 1 | 0 | 0 | 0 | 9 |
| Mixed communities | 5 | 3 | 3 | 19 | 0 | 8 | 19 |
| Algae | 0 | 0 | 1 | 0 | 1 | 2 | 2 |
| More than one | 3 | 0 | 0 | 0 | 0 | 0 | 3 |

Number of datasets by organism and by what was measured in the cells. One set can count in several columns. The three sets in the last row all include *E. coli* and yeast, so *E. coli* has cytometry data, but only there.

- Single-cell data is in 14 of the 73 sets. Only one of them is from a full-scale plant (64 Belgian digesters, one sample each).
- Only 15 sets have pilot or plant scale data. *E. coli* has none, fungi have none, and bacteria that make products have one.
- Each set is one study. As far as I can tell, no two were designed to line up with a shared control strain or medium.
- Several sets have a single cell sample per run, which can't show how the cells change during the run.

## Words I use

- Flow cytometry: a machine that measures cells one by one as they pass a laser.
- RNA-seq and microarrays: read which genes are active in a sample.
- Proteome and metabolome: the proteins and the small molecules in the cell.
- 16S and metagenome: read which microbes are present in a mixed sample.
- Chemostat: a tank fed at a steady rate so the culture settles. Turbidostat: the same, held at a fixed cell density. Retentostat: a chemostat that holds the cells back. Fed-batch: a tank fed over time until the run ends.
- Steady state: the point where a chemostat's readings stop changing.
- Held out: kept aside when training a model, then used to test it.

## Where I started: public runs with the tank's readings

### *Pseudomonas putida* in continuous culture, ULiège and Delvigne lab (Sehrt 2026)

- **What it is:** Continuous cultures with raw flow cytometry (a machine that measures cells one by one as they pass a laser) and the reactor's readings, from a paper on population collapse. 16.9 GB, CC BY 4.0.
- **Good for:** Looking at how a population reacts to repeated pulses of a stressor, with cells measured every 10 to 15 minutes.
- **Can't do:** One organism and one lab. The files are big, and the raw cytometry is in archives that take a while to unpack.
- **Idea:** Train a model to predict how the cell population shifts after a pulse, then test it on a different run.

Data: https://zenodo.org/records/24502745

### Brewing yeast cultivations with inline and offline data

- **What it is:** 52 cultivations of two yeast strains (*Saccharomyces cerevisiae* and *S. pastorianus*), 72 to 76 hours each, 48 at 0.7 L (12 experiments in four parallel reactors) and 4 at 10 L. 30 inline variables every 30 seconds and 13 offline variables sampled up to three times a day. CC BY 4.0.
- **Good for:** A clean, time-aligned set of tank readings across many runs with different settings.
- **Can't do:** Two strains in wort media. The cell-side readings are an electrical signal that tracks live cells (dielectric) and offline viability, so there's no single-cell data.
- **Idea:** Predict end-of-run outcomes from the first hours of a run, and see how much transfers from 0.7 L to 10 L.

Data: https://zenodo.org/records/19690248

### *E. coli* scale-down fed-batches with RNA-seq (Bafna-Rührer 2024, glucose oscillations)

- **What it is:** Fed-batch runs in small Ambr 250 reactors: 6 strains (a wild type and 5 regulator knockouts), each in triplicate under normal feed and under repeated glucose feast and famine. 44 RNA-seq runs in SRA. The fermentation data is in the authors' GitHub repo (MIT licence); the Zenodo copy is restricted. Paper is CC BY-NC-ND.
- **Good for:** Matching a gene-activity snapshot to the full reactor log of the same run.
- **Can't do:** Roughly one transcriptome per run, so no gene-activity time course. Lab scale.
- **Idea:** Ask whether a model can predict a held-out strain's behaviour under oscillating feed.

Data: https://github.com/jonruh/Effects-of-glucose-oscillations-on-E.-coli

### *E. coli* with glucose and oxygen oscillations (Bafna-Rührer 2024, second study)

- **What it is:** 12 reactors, 3 per arm (control, glucose oscillation, oxygen oscillation, both), with oscillations repeated every 10 minutes, 18 RNA-seq samples taken in feast and famine phases, and online readings. Data on Zenodo, CC BY 4.0. Paper is CC BY-NC-ND.
- **Good for:** A second, similar set to test whether what you learned on the first one carries over.
- **Can't do:** Only 3 reactors per arm.
- **Idea:** Train on the first study and test on this one.

Data: https://doi.org/10.5281/zenodo.10642598

### *E. coli* in a stirred tank plus plug-flow loop (Löffler 2016, Simen 2017, Takors lab)

- **What it is:** RNA-seq time courses from scale-down chemostats: 98 samples from glucose-limited runs (Löffler 2016) and 59 from ammonia-limited runs (Simen 2017). The counts are in the papers' supplements and GEO.
- **Good for:** Seeing how gene activity changes over 28 hours when cells cycle through different zones of a tank.
- **Can't do:** The reactor logs were never deposited, so you get cells without the tank's readings.
- **Idea:** Use them as the cell-side half of a pair if you have matching tank data.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE90743

## Flow cytometry next to process data

### Biogas reactor fed glycolate for 526 days (Günther 2018)

- **What it is:** One 3.5 L reactor, 178 cytometry samples (community fingerprints from DAPI-stained cells) with daily biogas and process data and two breakdowns. 16 16S runs in ENA, cytometry files on FlowRepository through a link in the paper. CC BY 4.0 article.
- **Good for:** A long series with real failures and the cytometry data in the same table as the process data.
- **Can't do:** One reactor, so there's no held-out run. Cytometry is every 3 days or so, process data daily.
- **Idea:** Check how early the cytometry fingerprint moves before each breakdown, using blocks of time as test sets.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB27800

### Chain-elongation reactor, 241 days (Lambrecht 2019)

- **What it is:** One continuous reactor over eight pH stages, 89 cytometry time points, caproate and caprylate production. Cytometry files on FlowRepository (the record page returned an error when I checked), 27 16S runs in the public sequence archives.
- **Good for:** Seeing how a microbial community's cytometry fingerprint tracks product formation as pH changes.
- **Can't do:** One reactor. The process numbers are in a PDF supplement, so someone has to type them in.
- **Idea:** Link fingerprint changes to pH steps, then try to predict product levels from the fingerprint.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA504543

### Wastewater community hit with fosfomycin, 672 hours

- **What it is:** A 1 L continuous bioreactor with 28 cytometry samples, plus pH, OD, cell number, COD and antibiotic levels. GFP-tagged *P. putida* was added at 432 and 529 hours. CC BY 4.0 article, cytometry on FlowRepository, 6 16S runs.
- **Good for:** Watching a community respond to an antibiotic over four weeks.
- **Can't do:** 28 samples is coarse. The process series are plotted in the paper and I couldn't confirm they're deposited as tables.
- **Idea:** Test whether cytometry shows the response before COD does.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA745084

### Mock community, then a wastewater community, with pH and temperature pulses, 435 hours

- **What it is:** One continuous reactor run for 435 hours: a mock community for 216 hours, then a community from a wastewater plant for 219 hours, with disturbance pulses and an invader. Cytometry sorted into gates, 35 16S runs of sorted gates. CC BY 4.0 article.
- **Good for:** A test bed for early-warning ideas, since the community's stability is the outcome.
- **Can't do:** No product outcome. The sampling interval isn't stated in the parts I read.
- **Idea:** Try early-warning signals on the gated cell counts around each pulse.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5770544

### ReacSight: eight parallel yeast cultures with cytometry every 2 hours

- **What it is:** Eight small continuous cultures (*S. cerevisiae*, plus an *E. coli* isolate) run by a control platform. Raw data zip of 496.6 MB on Zenodo, CC BY 4.0.
- **Good for:** Dense cell measurements from many cultures run at once.
- **Can't do:** It's a synthetic-biology control platform, so the outcomes are expression stability and mix of species, not product. No pH, oxygen or off-gas logs.
- **Idea:** Use it to train models of how cell populations drift under control.

Data: https://zenodo.org/records/4776009

### Online cytometry every 12 minutes in chemostats and Segregostats (Henrion 2023, Delvigne lab)

- **What it is:** Eight runs in 1 L reactors across four fluorescent reporter systems in *E. coli*, yeast and *B. subtilis*, including washout of burdened subpopulations. CC BY 4.0 source data file with the paper.
- **Good for:** Seeing how subpopulations appear and disappear over time.
- **Can't do:** Only the processed source data is public, not the raw cytometry files. No oxygen, pH or off-gas logs.
- **Idea:** Fit population models to the subpopulation traces.

Data: https://www.nature.com/articles/s41467-023-41917-z

### *E. coli* and yeast chemostats with glucose pulses

- **What it is:** 15 glucose-limited chemostat runs of *S. cerevisiae* and *E. coli* with pulses of glucose. Cytometry summaries (mean, spread, subpopulations) sit next to oxygen, off-gas and pH. CC BY 4.0 article and supplement.
- **Good for:** One of the few sets with cytometry and the usual tank sensors in the same runs.
- **Can't do:** The raw cytometry isn't deposited, only the summary numbers in the paper's supplement.
- **Idea:** Test how much the cytometry summaries add on top of the tank sensors, once you have the raw files from other sets.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2019.00187/full

## Yeasts

### Yeast secretion platform, eight parallel turbidostats (Sosa-Carrillo 2023)

- **What it is:** *S. cerevisiae* strains making six different secreted proteins in small (20 mL) turbidostats (cultures kept at a fixed cell density), cytometry every 45 minutes, and the amount of secreted protein at the end of each run. Zenodo, CC BY 4.0.
- **Good for:** Pairing a stress response inside the cell with how much protein comes out.
- **Can't do:** Lab scale, a lab strain, and the secretion readout is a relative bead signal, not g/L.
- **Idea:** Predict secretion from the first hours of cytometry, then see if it holds for a protein the model hasn't seen.

Data: https://zenodo.org/records/7418639

### Two Brazilian sugarcane ethanol plants (Lino 2024)

- **What it is:** 56 metagenomes (reads of all the DNA in a sample) from plant process samples, with ethanol yield, acidity, yeast viability and cell counts. Two plants, three sampling dates in one 2017 season. Reads on ENA.
- **Good for:** A rare look at a real industrial yeast fermentation and the bacteria living in it.
- **Can't do:** Two plants and one season, so few units to hold out. It's community composition, not single-cell state.
- **Idea:** Test whether contaminant bacteria in the tank explain drops in yield.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB33675

### 258 yeast and bacteria ethanol fermentations (Lino 2021)

- **What it is:** A plate-scale grid of industrial ethanol yeast with six contaminant bacteria in combination, flow cytometry counts of each species and ethanol yield. The data sits in the paper's Source Data spreadsheet.
- **Good for:** Seeing which contaminant combinations hurt ethanol yield.
- **Can't do:** One end-of-run sample per fermentation, so no time course. It counts cells, it doesn't measure their state.
- **Idea:** Fit a model of species interactions and check its predictions on a held-out combination.

Data: https://doi.org/10.1038/s41467-021-21844-7

### *Rhodotorula toruloides* under nitrogen limitation (multi-omics)

- **What it is:** Strain NBRC 0880 in 50 mL shake flasks under nitrogen-rich and nitrogen-limited conditions, in triplicate. Proteome, redox and phosphorylation changes and lipid profiles at 24, 48 and 72 hours. PNNL DataHub, CC BY 4.0.
- **Good for:** A deep look at how an oil-making yeast rewires itself when nitrogen runs out.
- **Can't do:** Two conditions and three time points. The process outcome is in the paper, not the data record.
- **Idea:** Use it to see which protein-level changes a model has to capture for a lipid producer.

Data: https://doi.org/10.25584/3367537

### *Yarrowia lipolytica* 20 L fed-batch (transcriptome time course)

- **What it is:** One 20 L fed-batch with an 11-point microarray time course across the switch from growth to lipid accumulation.
- **Good for:** Seeing gene activity in a larger tank as cells change what they do.
- **Can't do:** A single run, microarray (older than RNA-seq), and the outcome curves are in a figure.
- **Idea:** Check whether a model trained elsewhere can place these cells on the growth-to-lipid switch.

Data: https://omicsdi.org/dataset/biostudies-arrayexpress/E-GEOD-29046

### TU Delft yeast chemostat compendium (170 arrays, 55 conditions)

- **What it is:** *S. cerevisiae* CEN.PK113-7D in chemostats under 55 steady-state conditions with full cultivation parameters. GEO, CC BY 2.0.
- **Good for:** A many-condition expression set for one lab strain.
- **Can't do:** Growth rate is a set point, there's no process outcome to predict, and it's microarray.
- **Idea:** Pretrain a model on how gene activity moves across conditions, then fine-tune on a production set.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE11452

### INRAE wine fermentation design (15 runs)

- **What it is:** *S. cerevisiae* EC1118 in 15 fermentations from a Box-Behnken design over nitrogen addition (at the start or in stationary phase) and temperature, with online CO2 and online GC-MS of headspace volatiles (a gas analyser reading aroma compounds). One CSV per run. Etalab 2.0.
- **Good for:** Matching off-gas readings to a designed set of conditions.
- **Can't do:** The variation is designed, there are no failures, and there's no cell physiology data.
- **Idea:** A small test of predicting fermentation kinetics from off-gas.

Data: https://doi.org/10.57745/MUFRM9

### Wine yeast phenomics (Peltier 2018)

- **What it is:** 35 yeast strains across 5 grape musts, plus a micro-oxygenation set, with CO2 weight-loss kinetics and end chemistry. CC BY 4.0, in the paper's supplementary tables.
- **Good for:** Many strains in many conditions, so you can see how strain and environment combine.
- **Can't do:** CO2 loss is a proxy and the SI holds derived kinetic parameters. There are no failures and no cell state beyond the starting cell count.
- **Idea:** Predict a held-out strain's fermentation kinetics.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5774694

## *Komagataella phaffii* (*Pichia pastoris*)

### Protein burden in chemostats (6 strains)

- **What it is:** Strains making insulin precursor or Mambalgin-1, grown in BioLector microplates and in chemostats, with transcriptome (36 runs in SRA), intracellular proteome and secretome (PRIDE) at 60 h and 90 h. BioLector analysis on Zenodo.
- **Good for:** Seeing what making a foreign protein costs the cell.
- **Can't do:** Six strains, so it's a small set. Product is relative abundance, not mg/L.
- **Idea:** Test whether burden signatures predict which strains secrete well.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1144800

### Retentostat time courses of a VHH-secreting strain (Rebnegger)

- **What it is:** Retentostat runs at 1.4 L (a chemostat that holds back the cells) plus reference chemostats at a growth rate of 0.1 per hour, with 24 RNA-seq samples, lipid profiles, viability and nanobody titre. Data and code on GitHub (MIT) and Zenodo (CC BY 4.0, 1.8 GB).
- **Good for:** Cells at near-zero growth, where protein production per cell can be tracked over time.
- **Can't do:** Six runs, one strain, one product.
- **Idea:** Build a model that predicts titre per cell from the transcriptome.

Data: https://doi.org/10.5281/zenodo.10148579

### Oxygen-limited chemostats with redox sensors

- **What it is:** Four 1 L to 1.8 L chemostats with roGFP redox sensors inside organelles, sampled at 30% dissolved oxygen and at oxygen-limited settings: 16 transcriptomes (4 reactors x 4 states) and proteome. Paper is CC BY-NC.
- **Good for:** A look at cell redox state during a shift in oxygen.
- **Can't do:** Four reactors. The sensor readouts and productivity values are in the article, not the deposits.
- **Idea:** Use the redox sensor readouts to teach a model what oxygen stress looks like.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE277464

### Eight fed-batches with dielectric spectroscopy

- **What it is:** Eight runs making two hepatitis B antigens, with an in-tank permittivity probe (an electrical signal that tracks live biomass) at 17 frequencies, conductivity, stirrer speed and feed, base and antifoam pumps, in one spreadsheet. Zenodo, CC BY 4.0.
- **Good for:** Process logs paired with a live-biomass probe across eight runs.
- **Can't do:** No product measurement, and the record doesn't list offline biomass or which settings changed between runs.
- **Idea:** Test how far a probe-only model gets at predicting biomass.

Data: https://doi.org/10.5281/zenodo.14264619

### Nine clones with one copy of the same gene

- **What it is:** Microarray transcriptomes of nine clones making human serum albumin at different rates. ArrayExpress.
- **Good for:** The productivity spread comes from the clone, so you can look for what explains it.
- **Can't do:** Nine clones, plate scale, and the productivity values are in the paper, not the record.
- **Idea:** A small test of whether transcriptomes separate high and low producers.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-MTAB-5124

### 10,000 L industrial phytase fed-batch

- **What it is:** 13 transcriptome time points from one industrial-scale run, with growth rate, biomass and enzyme activity plotted at the same points.
- **Good for:** One of the few public views of gene activity at 10,000 L.
- **Can't do:** A single fermentation and the outcome values are in a figure. No sensor traces.
- **Idea:** Compare cell state at 10,000 L with what small-scale sets show.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE142326

### Growth rate and limitation vs cell composition (*K. phaffii* and *Cupriavidus necator*)

- **What it is:** Proteome plus a deposited flow cytometry set across three limitation regimes.
- **Good for:** Seeing how cell composition shifts with growth rate.
- **Can't do:** Three regimes. The outcomes aren't deposited, and the paper says other data is on request.
- **Idea:** Use it to learn how growth rate shows up in the proteome.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD041491

### Raw flow cytometry of *K. phaffii* across pH and buffers

- **What it is:** 96 raw cytometry files for strain X33 with a two-channel readout for replicative age (mCherry) and viability (CFDA), across ICP buffer at pH 3 to 6 and MOPS at pH 4 to 7, three replicates each, with unstained controls. Zenodo, CC BY 4.0.
- **Good for:** One of the few raw cytometry sets for this yeast, with real single-cell structure.
- **Can't do:** No bioreactor, no product, no process outcome.
- **Idea:** Build a viability and age reader for this yeast.

Data: https://doi.org/10.5281/zenodo.20157668

### 19 high-density fed-batches of three yeasts with an online optical signal

- **What it is:** 19 fed-batch runs of *P. pastoris*, *Yarrowia lipolytica* and *Kluyveromyces marxianus*, with 173 paired points of online OD860 and offline biomass, built for leave-one-batch-out tests. Zenodo, CC BY 4.0.
- **Good for:** A clean multi-batch set for testing soft sensors (models that infer a hard-to-measure value from easy ones).
- **Can't do:** 173 paired points across three species, the probe is a biomass proxy, and there's no product titre.
- **Idea:** Train a soft sensor on 18 batches and test on the 19th.

Data: https://doi.org/10.5281/zenodo.17540316

## *E. coli*

### Phenylalanine-producing *E. coli*, stirred tank vs scale-down

- **What it is:** Proteomes of three runs in a well-mixed tank and a two-compartment scale-down reactor. PRIDE.
- **Good for:** Seeing how the proteome changes when cells cycle through uneven zones.
- **Can't do:** Three runs. The titre and sensor traces sit in a paywalled paper.
- **Idea:** Compare the proteome shift with transcriptome shifts in other scale-down sets.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD078680

### 24 designed fed-batches of an industrial *E. coli* process

- **What it is:** Cultivations of an industrial strain making an scFv (an antibody fragment), with spectra of the inclusion bodies, titre, purity and refolding yield. Zenodo, CC BY 4.0.
- **Good for:** A rare set that links process settings to product quality in an industrial-style process.
- **Can't do:** The spectra describe the product, not live cells. One measurement per cultivation, and the strain is proprietary.
- **Idea:** Predict titre and purity from process settings and product spectra.

Data: https://zenodo.org/records/16315733

### Intracellular and extracellular metabolome of succinate runs

- **What it is:** Three bioreactor runs of an *E. coli* strain that makes succinate, 13 time points each, pools inside and outside the cell. MetaboLights.
- **Good for:** A time course of what's inside the cells next to what's in the broth.
- **Can't do:** Three runs of one condition, and sensor traces aren't in the deposit.
- **Idea:** Use it to ground a model of cell metabolism over a run.

Data: https://www.ebi.ac.uk/metabolights/MTBLS6667

### On-line broth metabolomics every 5 minutes

- **What it is:** Three succinate fermentations, about 1,160 samples of broth read by mass spectrometry. MetaboLights.
- **Good for:** Dense, fast chemistry of the broth.
- **Can't do:** It measures the broth, not the cells, and there are three runs of one strain.
- **Idea:** Model how broth chemistry moves minute by minute.

Data: https://www.ebi.ac.uk/metabolights/MTBLS7889

### Four *E. coli* lineages in 12 batch fermentations (Tanaka 2026)

- **What it is:** Time courses of metabolites inside and outside the cells for K-12, B, W and C lineages. In the paper's Supporting Information (CC BY-NC-ND article).
- **Good for:** Comparing how different lineages handle the same conditions.
- **Can't do:** No machine-readable deposit. The numbers are in a PDF. The strains don't make a product.
- **Idea:** Check whether a model separates lineages by their metabolite profiles.

Data: https://doi.org/10.1021/acs.analchem.6c01820

### Bioprocess Atlas, 171 published runs across six organisms

- **What it is:** A compilation of published bioreactor runs reduced to a common format: 8 measured datasets and 171 runs across *E. coli*, *B. subtilis*, two *Saccharomyces*, *K. phaffii* and CHO cells (per the v0.4 notes; the latest release is v0.5.0). Zenodo, CC BY 4.0. The GitHub repo has no licence file.
- **Good for:** A shared schema and a map of what's already published.
- **Can't do:** It's a secondary compilation, one of its organisms is a mammalian cell line, and there are no cell-level measurements.
- **Idea:** Use the schema as a template for how to describe a run.

Data: https://zenodo.org/records/24287599

### Engineered *E. coli* making isopentenol and limonene

- **What it is:** Time-series proteomics and metabolomics for 6 strains at 7 time points, with production. On GitHub, from the Brunk 2016 data.
- **Good for:** A design-build-test example with cell state and production side by side.
- **Can't do:** Six strains. The repo also generates simulated data, so keep real and simulated files apart.
- **Idea:** Test machine-learning models of pathway behaviour on real omics.

Data: https://github.com/JBEI/KineticLearning

## Other bacteria that make things

### *Zymomonas mobilis* 2,3-butanediol campaign (NREL)

- **What it is:** 194 fermentations of an engineered strain, with near-infrared spectra (light absorbed by the broth) and HPLC chemistry per sample. The DOI resolves to an OSTI record that points to the NREL data catalog, which returned an error when I checked. Code on GitHub.
- **Good for:** A large set pairing spectra with measured chemistry.
- **Can't do:** Most spectra are of filtered, cell-free samples, so they carry broth chemistry. Only a subset of runs has spectra with cells in the light path.
- **Idea:** Build soft sensors that read chemistry from spectra and test them on held-out runs.

Data: https://doi.org/10.7799/2572585

### *Clostridium autoethanogenum* growth-rate chemostats

- **What it is:** 23 steady states on CO or syngas, RNA-seq on 20 of them. GEO.
- **Good for:** Seeing how a gas-fermenting bacterium's gene activity changes with growth rate.
- **Can't do:** One sample per steady state, so it explains and can't forecast. Only 6 distinct conditions.
- **Idea:** Fit growth-rate-dependent gene programs.

Data: https://www.omicsdi.org/dataset/geo/GSE196640

### *C. autoethanogenum* ATP homeostasis chemostats

- **What it is:** Chemostats at four biomass levels with 12 transcriptomes (GEO), plus physiology data across gas-liquid transfer settings.
- **Good for:** A look at what happens near a metabolic limit.
- **Can't do:** I couldn't confirm where the physiology table sits.
- **Idea:** Mark which gene-level changes show up as cells approach the limit.

Data: https://www.omicsdi.org/dataset/geo/GSE90792

### *C. autoethanogenum* on CO, high-H2 CO and syngas

- **What it is:** 24 steady-state cultures with DIA proteome (a mass spectrometry method for measuring proteins), intracellular metabolome and per-culture rates.
- **Good for:** Proteome plus metabolites across three gas mixes.
- **Can't do:** The proteome covers only about 12 of the 24 steady states. Many outcomes are in figures.
- **Idea:** Learn how gas mix reshapes the proteome.

Data: https://link.springer.com/doi/10.1186/s13068-018-1052-9

### *C. autoethanogenum* evolved on gas, with washout events

- **What it is:** Evolved and parental chemostats with proteome, metabolome and dilution rates. PRIDE.
- **Good for:** A small set with real washout events (the culture failing to hold).
- **Can't do:** Five strains and two washouts, reported in the text.
- **Idea:** Compare evolved and parental proteomes to see what adaptation changes.

Data: https://www.omicsdi.org/dataset/pride/PXD048075

### *C. autoethanogenum* reverse-engineered mutants

- **What it is:** 15 syngas chemostat steady states with DIA proteome and per-run rates. PRIDE.
- **Good for:** Testing which mutations explain the evolved behaviour.
- **Can't do:** One proteome per run and five strains.
- **Idea:** Check if a model can link a mutation to a proteome change.

Data: https://www.omicsdi.org/dataset/pride/PXD062027

### *Lactiplantibacillus plantarum* across 24 to 29 conditions

- **What it is:** 29 pH-controlled 0.5 L batch fermentations in a factorial design (temperature, salt, pH, amino acids, oxygen), with 56 two-colour arrays comparing fermentations, plus growth rate and maximum OD. GEO.
- **Good for:** Mapping fermentation conditions to gene activity.
- **Can't do:** One sample per fermentation. Organic acid values sit in a platform I didn't confirm is still online.
- **Idea:** Predict growth from the transcriptome of a held-out condition.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3389018

### *Lactococcus lactis*, three strains over 12 conditions

- **What it is:** Transcriptomes of IL1403 and KF147 (32 each in GEO) across fermentation conditions, with survival after heat and oxidative stress. The paper also covers SK11.
- **Good for:** Comparing strains under the same conditions.
- **Can't do:** Three strains, the survival test is a lab stress challenge, and I couldn't confirm the SK11 accession.
- **Idea:** Check whether strain differences show up in gene activity.

Data: https://www.omicsdi.org/dataset/geo/GSE72042

### *Clostridium beijerinckii* ABE fermentation time course

- **What it is:** RNA-seq at 6 time points, 3 biological replicates each, with solvent outcomes. The SRA project also holds genome sequencing and other studies, so pick the RNA-seq runs.
- **Good for:** A within-run gene-activity time course with a solvent outcome.
- **Can't do:** Three runs, and the process and cytometry data are plotted, not deposited.
- **Idea:** Follow the switch from acids to solvents in gene activity.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC5975590

### *Bacillus licheniformis* enzyme production fed-batches

- **What it is:** 20 RNA-seq datasets and 2D proteome across stages of 3 fermentations of a protease producer. SRA.
- **Good for:** Gene and protein activity over an industrial-style fed-batch.
- **Can't do:** Three runs, and protease activity is published as a percentage curve for one of them.
- **Idea:** Look for markers of the production phase.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC3878961/

### *C. autoethanogenum* with more hydrogen

- **What it is:** Six chemostats under two gas conditions with proteome, lysine-acetylation changes and metabolome.
- **Good for:** Seeing how extra hydrogen changes the cell's proteins.
- **Can't do:** Two conditions, and biomass and titres were similar, so the outcome barely varies. I couldn't find a proteome accession.
- **Idea:** Check what changes inside the cell when the outcome doesn't.

Data: https://link.springer.com/10.1186/s13068-024-02554-w

## Fungi and *Streptomyces*

### *Trichoderma reesei* protein production load (Pakula 2016)

- **What it is:** 18 bioreactor runs of six strains with RNA-seq time courses (72 runs of reads) and tables of oxygen use, biomass and protein per run. CC BY 4.0.
- **Good for:** A well-labelled set of how protein production loads a fungus over time.
- **Can't do:** Six strains, batch not fed-batch. RNA-seq stops at 64 h while the runs go to 112 h.
- **Idea:** Test whether gene activity at 24 h predicts protein at 112 h on a held-out strain.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA293671

### *Streptomyces coelicolor* fermenter time series

- **What it is:** 5 runs with about 100 arrays over phosphate or glutamate depletion. GEO and FAIRDOMHub.
- **Good for:** High-resolution gene activity through a nutrient shift.
- **Can't do:** Few runs. Outcomes for several runs are only in figures.
- **Idea:** Pool with the next entry to see what stays the same across studies.

Data: https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-GEOD-18489

### *S. coelicolor* M145 vs M1152, 6 batch fermentations

- **What it is:** RNA-seq and proteome time series for a wild type and an engineered strain. GEO and PRIDE.
- **Good for:** Seeing what removing gene clusters does to the cell over a run.
- **Can't do:** Two strains and six runs. The antibiotic values come from figures.
- **Idea:** Compare the two strains' regulation to see where the engineered one differs.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE132487

### *Penicillium chrysogenum* designed fed-batches (14 runs)

- **What it is:** Per-run cell shape and viability from flow cytometry, with oxygen use and productivity. In the paper's tables.
- **Good for:** A designed set with a cytometry readout and production per run.
- **Can't do:** Only run-level averages are public, and the paper says other data is on request.
- **Idea:** Test whether pellet shape predicts productivity.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC7020361/

### *P. chrysogenum* penicillin decline in long chemostats

- **What it is:** Arrays at 75, 200, 350 and 500 h in two chemostats, as production falls. GEO.
- **Good for:** A rare public case of a production decline with gene activity before and after.
- **Can't do:** Only two runs have arrays. Productivity per time point is in figures.
- **Idea:** Look for gene changes that come before the drop.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE24212

### *T. reesei* Rut-C30 lactose chemostats

- **What it is:** 9 steady states on 3 conditions with transcriptome and protein production rate. GEO.
- **Good for:** Linking gene activity to protein production rate.
- **Can't do:** Steady state, so state and outcome are measured together. The table is in a PDF.
- **Idea:** Fit a simple model from transcriptome to production rate.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE30458

### *T. reesei* lactose fed-batches, NG14 vs Rut-C30

- **What it is:** 4 runs with kinetic transcriptome over the first 24 hours of induction, plus a companion set. GEO.
- **Good for:** Early gene response after induction in two strains.
- **Can't do:** Four arrayed runs. The outcomes are in figures and the arrays are ratios to time zero.
- **Idea:** Check how quickly the two strains separate.

Data: https://pmc.ncbi.nlm.nih.gov/articles/PMC4279801/

### *Streptomyces albidoflavus* nybomycin strains

- **What it is:** RNA-seq from 5 engineered strains at three time points (growth, early and late production), 3 replicates each, 45 samples. GEO.
- **Good for:** Seeing how each engineering step changes gene activity over time.
- **Can't do:** Five strains. I didn't see the titres or the culture format in the record, and I couldn't open the paper.
- **Idea:** Link edits in the strain to changes in the transcriptome.

Data: https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE240471

### Mycoprotein fungus *Fusarium venenatum*, colonial variants

- **What it is:** Whole genomes of 25 isolates from commercial fermentation and RNA-seq of selected ones (26 genome and 50 RNA-seq runs in SRA). CC BY-NC-ND article.
- **Good for:** Context on why a commercial fungal fermentation loses output.
- **Can't do:** No time series from the fermenter and no process logs.
- **Idea:** Use the variants as a reference for what failing cells look like.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJNA1151243

## Mixed communities: biogas digesters and wastewater

### Glycerol-shocked sludge reactors (Krohn 2025)

- **What it is:** 6 reactors fed sludge for 24 weeks, with foaming induced in 3 of them by overloading. 215 16S samples, 16 metagenomes, metabolomics and a master process table, on GitHub and SRA. The repo has no licence file, so ask the authors before reuse.
- **Good for:** Daily gas data next to regular microbial samples through real failures.
- **Can't do:** Only 3 failing units, and the shock is known in advance.
- **Idea:** Test whether the community shifts before the foaming starts.

Data: https://github.com/Andy-Ball-Lab/j.watres.2025.123548

### Six full-scale biogas reactors in Italy, 18 months (Santinello 2024)

- **What it is:** Six industrial-scale fermenters sampled 10 times over 18 months, roughly every two months, with genome-resolved metagenomes (58 runs in SRA; the paper rebuilds 529 genomes) and operational and chemical tables.
- **Good for:** A rare full-scale set with genomes of the organisms.
- **Can't do:** About two months between samples, so short events fall between them.
- **Idea:** Link which organisms disappear before the souring.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA1101514

### Swedish commercial biogas plants (Singh 2021)

- **What it is:** Commercial plants in Sweden, sampled around disturbances, with 391 amplicon runs of one acetate-forming gene (FTHFS) and operator process data. CC BY 4.0.
- **Good for:** Full-scale plants around real disturbances.
- **Can't do:** State is one gene, and sampling is uneven before events.
- **Idea:** Test if the gene's abundance moves before the plant drifts.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA723176

### Sludge digesters with fat, oil and grease shocks

- **What it is:** Sludge digesters given a moderate single, a large single, or repeated fat, oil and grease shocks, with 128 16S runs across three BioProjects (24, 24 and 80). I couldn't open the papers, so the process details come from the record titles.
- **Good for:** Both failing and non-failing shocks, so you have contrasts.
- **Can't do:** The process data are in the papers, which are paywalled, and I couldn't check how they line up with the samples.
- **Idea:** Separate the shocks that fail from those that don't.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA803944

### 20 full-scale digesters, monthly for a year

- **What it is:** Belgium and Luxembourg, farm, biowaste and sewage plants, with per-sample chemistry. CC BY 4.0 article, sequences on GenBank.
- **Good for:** A baseline of normal swings in healthy plants.
- **Can't do:** No failures. Only OTU sequences and tables are public, not raw reads.
- **Idea:** Learn what normal variation looks like before looking for alarms.

Data: https://doi.org/10.1186/s13068-018-1195-8

### German biogas plant through an ammonia crisis

- **What it is:** Monthly 16S over 587 days (samples SRS2630618 to SRS2630660) plus metagenomes and metatranscriptomes from the same fermenter in the linked BioProject, which also holds cow rumen and elephant samples from another study.
- **Good for:** A long full-scale series through an inhibition event.
- **Can't do:** One plant and monthly samples. The 16S samples and the deep sequencing sit under different accessions.
- **Idea:** Look for slow community drift ahead of the crisis.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA301928

### Two chain-elongation reactors with machine-learning prediction

- **What it is:** 59 time points per reactor, 90 16S runs and 114 metagenome runs, a process table, and a random-forest model of caproate and caprylate. CC BY 4.0.
- **Good for:** A worked example of predicting productivity from community data.
- **Can't do:** Two reactors, and no failure labels.
- **Idea:** Reuse the example as a baseline for a better model.

Data: https://www.ebi.ac.uk/ena/browser/view/PRJEB38353

### Digesters across 10 doses of ammonia and phenol

- **What it is:** 60 batch digesters, ten concentrations each of ammonia (0 to 50 g/L) and phenol (0 to 5 g/L) in triplicate, with 96 16S runs over time and degradation performance. Data in Brief, NCBI.
- **Good for:** Dose-response across many inhibitor levels.
- **Can't do:** Batch, not continuous. Ion Torrent reads.
- **Idea:** Test whether the community shows inhibition before performance drops.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA450311

### Dairy-manure digesters with a propionic acid shock

- **What it is:** Five 0.5 L semi-continuous digesters on dairy manure for 315 days: 2 controls on manure only, 3 overloaded with propionic acid. Weekly 16S in SRA.
- **Good for:** A long series with a known failure trigger.
- **Can't do:** Process data aren't deposited, and I only found one SRA accession.
- **Idea:** Pair with sets that have process data.

Data: https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2020.604838/full

### Pilot digesters overfed to acidosis

- **What it is:** Three 100 L digesters overfed with sugar beet pulp until they acidified, next to a steady reactor. pH daily, solids and ammonium weekly.
- **Good for:** A clean failure and recovery in small pilots.
- **Can't do:** Six sampling periods per reactor. Dense sensor data only in figures, and only OTU sequences are deposited.
- **Idea:** Look at the recovery phase for what comes back first.

Data: https://link.springer.com/article/10.1186/s13068-015-0309-9

### 80 full-scale digester samples (Germany, Austria, Netherlands)

- **What it is:** 80 samples from 45 large-scale reactors, with 16S, full chemistry and operator data, from August to December 2021. CC BY 4.0 article.
- **Good for:** A cross-plant snapshot, including industrial wastewater plants.
- **Can't do:** One snapshot per plant, with no time series or failures.
- **Idea:** Use as a prior on what plant types look like.

Data: https://link.springer.com/article/10.1186/s13068-024-02525-1

### 64 Belgian digesters with several readouts (De Vrieze 2021)

- **What it is:** 64 full-scale digesters at 63 plants, one sample each, with 16S (63 runs), metaproteome, metabolome and flow cytometry (FlowRepository).
- **Good for:** Four views of the same sample, including cytometry.
- **Can't do:** One sample per plant, and no methane or failure data.
- **Idea:** Test whether cytometry carries the same information as sequencing.

Data: https://www.ebi.ac.uk/pride/archive/projects/PXD024788

### Manure reactors with two ammonia shocks

- **What it is:** Three manure reactors given two ammonia shocks, sampled before and after each shock. The paper describes metagenomes and metatranscriptomes; the runs I found in the linked BioProject (24) are labelled as amplicons, so check which project holds which reads.
- **Good for:** Fast response to a shock, in DNA and RNA.
- **Can't do:** Only 4 time points per reactor, and the read types in the record don't match the paper's description.
- **Idea:** Compare how fast gene activity moves against how fast the community changes.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA983118

### Hydrogen-making serum bottles with an invader

- **What it is:** 24 semi-continuous 100 mL bottles making hydrogen, 12 with a heat-shocked (less diverse) inoculum and 12 without. Then 6 per group were invaded with *Lactobacillus plantarum* and 6 kept as controls. One invaded bottle collapsed. 288 16S runs. CC BY 4.0.
- **Good for:** Diversity and invasion in a controlled setup, with uninvaded controls.
- **Can't do:** Tiny vessels and one collapse only.
- **Idea:** Look at the community's path into the collapse.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA814689

### Activated-sludge foam community

- **What it is:** Weekly metagenomes, metatranscriptomes and metaproteomes for 14 months, plus 5 yearly samples, with plant sensor data. 189 runs in SRA, proteomes on PRIDE, a 1.7 GB data zip on Zenodo (CC BY 4.0).
- **Good for:** A multi-omic series with plant sensors on an engineered community.
- **Can't do:** The outcome is community change, not a process failure.
- **Idea:** Try forecasting community change from the sensors and omics together.

Data: https://www.ncbi.nlm.nih.gov/bioproject/PRJNA230567

## Algae

### OSPREY outdoor *Nannochloropsis* ponds, 2020 to 2023

- **What it is:** Three sites, with chlorophyll fluorescence, productivity and pest treatments. The article is CC BY 4.0 and says the CSV is CC0, but the publisher's site blocked my fetch, so I couldn't open the CSV myself.
- **Good for:** Years of outdoor data with a simple health signal.
- **Can't do:** Semi-continuous ponds have no clean run boundaries, and no crash flag. Microalgae, not a fermentation host.
- **Idea:** Test early-warning ideas on a messy real-world series.

Data: https://doi.org/10.3390/data9110126

### ATP3 outdoor algae raceways at 5 US sites

- **What it is:** Seasonal runs 2013 to 2015 with composition, pond operations and harvest data. Article in Scientific Data; the NREL data catalog returned an error when I checked, so I couldn't open the files.
- **Good for:** Large multi-site outdoor data with state and productivity.
- **Can't do:** Composition is coarse, and productivity follows season and site.
- **Idea:** See how much a model gains beyond season and site.

Data: https://doi.org/10.1038/sdata.2018.267

## Add yours

If you've got paired cell and tank data, public or shareable under a licence you name, I'd like to add it. What I'm looking for most:

- Single-cell or gene-activity data next to the tank's readings on one timeline.
- Pilot and plant scale runs, including runs that went wrong.
- *E. coli*, fungi and bacteria that make products at scale.
- Runs that include a reference strain or reference condition, so sets can be lined up.

Send a link, not files. If your data isn't in a public repository yet, Zenodo is free and gives you a DOI.

To send it, [open an issue with the form](https://github.com/ritaachour/cells-and-tanks/issues/new/choose), or open a pull request that adds a row to `datasets.csv`. Issues and pull requests are public, so only send what can be public. Fill in what you know and leave the rest blank. I check every submission by hand before it goes on the list.

## Credit

Every dataset belongs to the people who made it. Each entry links to their record. If you use a set, cite them.

Being listed doesn't mean the authors know about this list or support it.

If you sent a set in, your name goes next to it, if you want it there.

This list was started by Rita and Leonardo at Quorum (https://quorumintelligence.ai). The descriptions are ours and can be wrong. To fix one, or to have your data taken off, [open an issue](https://github.com/ritaachour/cells-and-tanks/issues/new).

The list itself (the descriptions and `datasets.csv`) is shared under [CC BY 4.0](LICENSE). Each dataset keeps its own licence.
