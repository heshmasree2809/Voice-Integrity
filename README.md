<div align="center">

# 🎙️ DCL DEEPFAKE SPEECH DETECTIONnnnnnn

### 🔊 Detecting Synthetic Voices Through Degradation-Consistent Learning

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&duration=3000&pause=800&color=00D9FF&center=true&vCenter=true&width=650&lines=Listen+Beyond+the+Noise...;Detect+AI-Generated+Speech;Robust+Deepfake+Audio+Detection;Degradation-Consistent+Learning)](https://git.io/typing-svg)

<br>

`🎤` ▁▂▃▄▅▆▇█▇▆▅▄▃▂▁ `🎧`

<br>

![Python](https://img.shields.io/badge/Python-3.12-blue?style=for-the-badge&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-Deep%20Learning-ee4c2c?style=for-the-badge&logo=pytorch&logoColor=white)
![Research](https://img.shields.io/badge/Project-Research-purple?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Experimental-orange?style=for-the-badge)

**Can an AI-generated voice still be detected when the audio is noisy, compressed, or distorted?**

</div>

---

## 🔊 About the Project

**Degradation-Consistent Learning (DCL) for Robust Deepfake Speech Detection Under Real-World Audio Distortions**

Deepfake speech generation is becoming increasingly realistic. Synthetic voices can imitate genuine speakers and create opportunities for voice-based fraud, impersonation, and misinformation.

However, real-world audio is rarely perfect. Background noise, reverberation, microphone limitations, and communication-channel distortions can affect the performance of deepfake detection systems.

This research explores a degradation-consistent learning approach that aims to maintain reliable deepfake detection even when speech recordings experience different audio distortions.

### 🎯 Main Objective

Develop a deepfake speech detection model that learns to identify genuine and AI-generated speech while maintaining consistent predictions across clean and degraded versions of the same recording.

---

## 🎧 Research Concept

```text
              🎙️ INPUT AUDIO
                    |
                    v
          +-------------------+
          |   Clean Speech    |
          +-------------------+
                    |
          +---------+----------+
          |         |          |
          v         v          v
       🔊 Noise   🏠 Reverb   📻 Filtering
          |         |          |
          +---------+----------+
                    |
                    v
          +-------------------+
          |   Feature         |
          |   Extraction      |
          +-------------------+
                    |
                    v
          +-------------------+
          |   CNN Detector    |
          +-------------------+
                    |
          +---------+----------+
          |                    |
          v                    v
      Genuine Voice        Spoof Voice
          |                    |
          +---------+----------+
                    |
                    v
          🎯 DCL Consistency
```

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🎙️ Deepfake Detection | Classifies genuine and spoof speech |
| 🔊 Noise Augmentation | Simulates background noise |
| 🏠 Reverberation | Simulates room acoustic effects |
| 📻 Bandwidth Limitation | Simulates restricted audio frequency ranges |
| 🔀 Combined Distortion | Combines multiple audio degradation types |
| 🧠 CNN Architecture | Learns discriminative audio representations |
| 🔄 Embedding Consistency | Encourages similar representations across audio conditions |
| 🎯 Prediction Consistency | Encourages stable predictions across degraded views |
| 📊 Evaluation | Uses EER, AUC and F1-score |

----

## 🧠 Model Architecture

The current implementation uses a compact CNN-based deepfake detector.

### Audio Processing Pipeline

```text
Audio Input
    |
    v
Mono Conversion
    |
    v
16 kHz Resampling
    |
    v
STFT / Log-Mel Features
    |
    v
48 Mel Frequency Bands
    |
    v
CNN Feature Extractor
    |
    +----------------------+
    |                      |
    v                      v
96-D Embedding       Classification
                           |
                           v
                    Genuine / Spoof
```

### Model Components

| Component | Configuration |
|---|---|
| Audio Sample Rate | 16,000 Hz |
| Audio Duration | 4 seconds |
| Feature Representation | Log-Mel Spectrogram |
| Mel Bands | 48 |
| CNN Channels | 16 → 32 → 48 → 64 |
| Embedding Dimension | 96 |
| Classification Classes | 2 |
| Degradation Classes | 5 |

### DCL Training Objectives

The training framework explores multiple learning objectives:

1. **Classification Loss:** Identifies genuine and spoof audio.
2. **Embedding Consistency Loss:** Encourages consistent embeddings between clean and degraded speech.
3. **Prediction Consistency Loss:** Encourages consistent classification predictions.
4. **Degradation Classification Loss:** Predicts the applied degradation category.

---

## 🔬 Audio Degradation Categories

The current framework supports five degradation categories.

| ID | Degradation | Description |
|---|---|---|
| 0 | Clean | Original audio |
| 1 | Noise | Background noise |
| 2 | Echo / Reverb | Synthetic reverberation |
| 3 | Band Limitation | Low-pass or telephone-like band-pass filtering |
| 4 | Combined | Noise + reverberation + bandwidth limitation |

**Research direction:** Extend synthetic degradation with real environmental noise recordings, measured room impulse responses, and communication codec distortions.

---

## 📂 Dataset

### ASVspoof 2019 Logical Access (LA)

This project uses the ASVspoof 2019 LA dataset for genuine and spoof speech classification.

Dataset partitions:

| Partition | Purpose | Samples |
|---|---|---:|
| Training | Model training | 25,380 |
| Development | Validation and tuning | 24,844 |
| Evaluation | Final evaluation | 71,237 |

Training and development data are organized using the official CM protocol labels.

### Dataset Organization

```text
data/
│
├── train/
│   ├── genuine/
│   └── spoof/
│
├── val/
│   ├── genuine/
│   └── spoof/
│
└── external/
    └── musan/
        └── noise/
```

MUSAN environmental noise integration is planned as an extension to the current synthetic noise augmentation.

**Dataset sources:**
- [ASVspoof](https://www.asvspoof.org/)
- [MUSAN – OpenSLR](https://openslr.org/17/)

---

## 📊 Preliminary Experimental Results

The following results are from one-epoch pilot experiments using 200 training batches and 100 validation batches.

They are preliminary experiments, not final ASVspoof benchmark results.

### Experiment 1: Initial Degradation Implementation

| Metric | Result |
|---|---:|
| Clean EER | 5.675% |
| Overall Degraded EER | 20.595% |
| Clean AUC | 0.9870 |
| Degraded AUC | 0.8932 |

### Experiment 2: Updated Synthetic Degradation

| Metric | Result |
|---|---:|
| Clean EER | 6.929% |
| Overall Degraded EER | 25.940% |
| Clean AUC | 0.9859 |
| Degraded AUC | 0.8277 |

### Individual Degradation Results

| Degradation | Initial EER | Updated EER |
|---|---:|---:|
| Noise | 34.645% | 37.640% |
| Echo / Reverb | 6.929% | 10.063% |
| Band Limitation | 8.044% | 15.877% |
| Combined | 30.815% | 41.435% |

**Observation:** The updated synthetic degradation pipeline did not improve robustness. Noise and combined distortions remain important challenges.

These results motivate further investigation into realistic environmental noise and acoustic degradation.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Core implementation |
| PyTorch | Deep learning |
| NumPy | Numerical processing |
| SciPy | Audio signal processing |
| SoundFile | Audio loading |
| Matplotlib | Visualization |
| Scikit-learn | Evaluation metrics |
| VS Code | Development environment |

---

## 📁 Project Structure

```text
dcl-deepfake-detection/
│
├── app/
│   ├── audio.py
│   ├── inference.py
│   ├── main.py
│   └── model.py
│
├── dcl/
│   ├── degradations.py
│   ├── losses.py
│   └── losses_backup.py
│
├── training/
│   ├── train.py
│   ├── train_backup.py
│   └── evaluate.py
│
├── scripts/
│   └── prepare_asvspoof.py
│
├── data/
│   ├── train/
│   └── val/
│
├── checkpoints/
│
├── web/
│   ├── app.js
│   ├── index.html
│   └── style.css
│
├── requirements.txt
├── pyproject.toml
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/heshmasree2809/dcl-deepfake-detection.git

cd dcl-deepfake-detection
```

### 2. Create a Virtual Environment

Windows PowerShell:

```powershell
py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```powershell
python -m pip install --upgrade pip

pip install -r requirements.txt
```

### 4. Prepare the Dataset

Download the ASVspoof 2019 LA dataset and arrange the extracted files according to the preparation script.

Run:

```powershell
python .\scripts\prepare_asvspoof.py
```

### 5. Run a Pilot Training Experiment

```powershell
python -m training.train --epochs 1 --batch-size 16 --max-train-batches 200 --max-val-batches 100 --output checkpoints\pilot_model.pt
```

### 6. Run Full Training

Full training should be performed only after selecting and validating the final degradation configuration.

Example:

```powershell
python -m training.train --epochs 20 --batch-size 16 --output checkpoints\final_model.pt
```

---

## 📈 Evaluation Metrics

The project uses the following metrics:

| Metric | Purpose |
|---|---|
| EER | Measures the error rate at the equal-error operating point |
| AUC | Measures discrimination between genuine and spoof speech |
| F1-score | Measures classification precision and recall balance |
| Training Loss | Monitors model optimization |
| Validation Loss | Monitors validation performance |

Lower EER and higher AUC generally indicate better detection performance.

---

## 🔭 Future Work

- [ ] Integrate real environmental noise recordings from MUSAN.
- [ ] Introduce measured room impulse responses.
- [ ] Evaluate multiple noise conditions and SNR levels.
- [ ] Add MP3, Opus and telephone codec distortions.
- [ ] Simulate distant microphone recordings.
- [ ] Compare DCL with classification-only training.
- [ ] Perform loss-component ablation studies.
- [ ] Evaluate using multiple random seeds.
- [ ] Perform final evaluation on the untouched ASVspoof evaluation partition.
- [ ] Improve inference and visualization.
- [ ] Prepare research findings for publication.

---

## 🎯 Research Contribution

The central research question is:

> Can degradation-consistent learning improve the robustness of deepfake speech detection under realistic audio distortions?

This project investigates whether learning consistent representations and predictions across clean and degraded speech can reduce the performance gap between ideal and real-world recording conditions.

---

## 👩‍💻 Author

**Heshma Sree Avuthu**

🎓 Computer Science and Engineering  
🔬 Research Interest: AI/ML, Audio Deepfake Detection and Robust Machine Learning

[![GitHub](https://img.shields.io/badge/GitHub-heshmasree2809-181717?style=for-the-badge&logo=github)](https://github.com/heshmasree2809)

---

<div align="center">

### 🎧 LISTEN. ANALYZE. DETECT.

` ▁▂▃▄▅▆▇█▇▆▅▄▃▂▁ `

**Building more robust deepfake speech detection through degradation-consistent learning.**

⭐ If you find this research interesting, consider starring the repository!

</div>
