import { useEffect, useMemo, useRef, useState } from "react";
import {
  Database,
  Cpu,
  PieChart,
  Activity,
  ArrowUpRight,
  Layers,
  BarChart3,
  TrendingUp,
  GitBranch,
  Clock,
  CheckCircle2,
  EyeOff,
  Eye,
  Maximize2,
  Minimize2,
  Crosshair,
  Download,
  ScatterChart,
} from "lucide-react";

const T = {
  page: "#F4F6FB",
  card: "#FFFFFF",
  subtle: "#F8F9FD",
  border: "#E4E8F1",
  borderStrong: "#D3DAE8",
  ink: "#101A3A",
  text: "#24304F",
  muted: "#5E6A85",
  grid: "#EDF0F7",
  axis: "#A3AEC4",
  brand: "#4F46E5",
  brandDeep: "#3730A3",
  brandSoft: "#EEF0FF",
};

const FONT = `"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

const MAIN_PILL_TABS = [
  { id: "segmentation", label: "Customer Segmentation", icon: Layers },
  { id: "four_graphs", label: "Graph Explorer", icon: BarChart3 },
  { id: "income_spend", label: "Income vs Spend Tier", icon: ScatterChart },
  { id: "curves", label: "Elbow & Silhouette", icon: TrendingUp },
  { id: "algorithms", label: "Algorithms", icon: GitBranch },
];

const FOUR_GRAPH_SUBTABS = [
  { id: "income_age", label: "1. Income per Age" },
  { id: "spend_ratio", label: "2. Spending Ratio" },
  { id: "spend_tier", label: "3. Spending Tier" },
  { id: "income_tier", label: "4. Income Tier" },
];

const KPI_COLORS = [
  { c: "#4F46E5", soft: "#EEF0FF", glow: "rgba(79,70,229,.18)" },
  { c: "#059669", soft: "#E6F7F0", glow: "rgba(5,150,105,.16)" },
  { c: "#D97706", soft: "#FEF3E2", glow: "rgba(217,119,6,.16)" },
  { c: "#9333EA", soft: "#F5ECFE", glow: "rgba(147,51,234,.16)" },
];

const KMEANS_CLUSTERS = [
  { id: 0, name: "Cluster 0", color: "#4F46E5" },
  { id: 1, name: "Cluster 1", color: "#0EA5E9" },
  { id: 2, name: "Cluster 2", color: "#A855F7" },
  { id: 3, name: "Cluster 3", color: "#F59E0B" },
  { id: 4, name: "Cluster 4", color: "#E11D48" },
];

const RAW_MALL_TUPLES = [
  [1, "Male", 19, 15, 39, 0.79, 2.6, 1, -0.616, -1.763],
  [2, "Male", 21, 15, 81, 0.71, 5.4, 1, -1.666, -1.821],
  [3, "Female", 20, 16, 6, 0.8, 0.38, 0, 0.338, -1.675],
  [4, "Female", 23, 16, 77, 0.7, 4.81, 1, -1.457, -1.772],
  [5, "Female", 31, 17, 40, 0.55, 2.35, 1, -0.038, -1.663],
  [6, "Female", 22, 17, 76, 0.77, 4.47, 1, -1.482, -1.735],
  [7, "Female", 35, 18, 6, 0.51, 0.33, 0, 1.095, -1.566],
  [8, "Female", 23, 18, 94, 0.78, 5.22, 1, -1.926, -1.721],
  [9, "Male", 64, 19, 3, 0.3, 0.16, 0, 2.645, -1.461],
  [10, "Female", 30, 19, 72, 0.63, 3.79, 1, -0.97, -1.636],
  [11, "Male", 67, 19, 14, 0.28, 0.74, 0, 2.496, -1.47],
  [12, "Female", 35, 19, 99, 0.54, 5.21, 1, -1.457, -1.664],
  [13, "Female", 58, 20, 15, 0.34, 0.75, 0, 2.01, -1.453],
  [14, "Female", 24, 20, 77, 0.83, 3.85, 1, -1.413, -1.618],
  [15, "Male", 37, 20, 13, 0.54, 0.65, 0, 1.0, -1.496],
  [16, "Male", 22, 20, 79, 0.91, 3.95, 1, -1.569, -1.625],
  [17, "Female", 35, 21, 35, 0.6, 1.67, 0, 0.294, -1.494],
  [18, "Male", 20, 21, 66, 1.05, 3.14, 1, -1.316, -1.572],
  [19, "Male", 52, 23, 29, 0.44, 1.26, 0, 1.317, -1.372],
  [20, "Female", 35, 23, 98, 0.66, 4.26, 1, -1.437, -1.51],
  [21, "Male", 35, 24, 35, 0.69, 1.46, 0, 0.289, -1.38],
  [22, "Male", 25, 24, 73, 0.96, 3.04, 1, -1.26, -1.457],
  [23, "Female", 46, 25, 5, 0.54, 0.2, 0, 1.667, -1.274],
  [24, "Male", 31, 25, 73, 0.81, 2.92, 1, -0.958, -1.406],
  [25, "Female", 54, 28, 14, 0.52, 0.5, 0, 1.82, -1.155],
  [26, "Male", 29, 28, 82, 0.97, 2.93, 1, -1.311, -1.309],
  [27, "Female", 45, 28, 32, 0.62, 1.14, 0, 0.87, -1.201],
  [28, "Male", 35, 28, 61, 0.8, 2.18, 1, -0.432, -1.266],
  [29, "Female", 40, 29, 31, 0.72, 1.07, 0, 0.643, -1.173],
  [30, "Female", 23, 29, 87, 1.26, 3.0, 1, -1.755, -1.291],
  [31, "Male", 60, 30, 4, 0.5, 0.13, 0, 2.395, -1.052],
  [32, "Female", 21, 30, 73, 1.43, 2.43, 1, -1.474, -1.237],
  [33, "Male", 53, 33, 4, 0.62, 0.12, 0, 2.034, -0.952],
  [34, "Male", 18, 33, 92, 1.83, 2.79, 1, -2.152, -1.157],
  [35, "Female", 49, 33, 14, 0.67, 0.42, 0, 1.558, -0.976],
  [36, "Female", 21, 33, 81, 1.57, 2.45, 1, -1.699, -1.134],
  [37, "Female", 42, 34, 17, 0.81, 0.5, 0, 1.119, -0.957],
  [38, "Female", 30, 34, 73, 1.13, 2.15, 1, -1.025, -1.065],
  [39, "Female", 36, 37, 26, 1.03, 0.7, 0, 0.562, -0.869],
  [40, "Female", 20, 37, 75, 1.85, 2.03, 1, -1.592, -0.975],
  [41, "Female", 65, 38, 35, 0.58, 0.92, 4, 1.784, -0.781],
  [42, "Male", 24, 38, 92, 1.58, 2.42, 1, -1.857, -0.954],
  [43, "Male", 48, 39, 36, 0.81, 0.92, 0, 0.893, -0.781],
  [44, "Female", 31, 39, 61, 1.26, 1.56, 1, -0.655, -0.855],
  [45, "Female", 49, 39, 28, 0.8, 0.72, 0, 1.163, -0.767],
  [46, "Female", 24, 39, 65, 1.62, 1.67, 1, -1.119, -0.876],
  [47, "Female", 50, 40, 55, 0.8, 1.38, 4, 0.471, -0.767],
  [48, "Female", 27, 40, 47, 1.48, 1.18, 1, -0.475, -0.805],
  [49, "Female", 29, 40, 42, 1.38, 1.05, 1, -0.237, -0.793],
  [50, "Female", 31, 40, 42, 1.29, 1.05, 1, -0.135, -0.789],
  [51, "Female", 49, 42, 52, 0.86, 1.24, 4, 0.499, -0.688],
  [52, "Male", 33, 42, 60, 1.27, 1.43, 1, -0.531, -0.735],
  [53, "Female", 31, 43, 54, 1.39, 1.26, 1, -0.47, -0.692],
  [54, "Male", 59, 43, 60, 0.73, 1.4, 4, 0.785, -0.64],
  [55, "Female", 50, 43, 45, 0.86, 1.05, 4, 0.74, -0.638],
  [56, "Male", 47, 43, 41, 0.91, 0.95, 4, 0.698, -0.638],
  [57, "Female", 51, 44, 50, 0.86, 1.14, 4, 0.652, -0.605],
  [58, "Male", 69, 44, 46, 0.64, 1.05, 4, 1.674, -0.56],
  [59, "Female", 27, 46, 51, 1.7, 1.11, 1, -0.596, -0.582],
  [60, "Male", 53, 46, 46, 0.87, 1.0, 4, 0.859, -0.518],
  [61, "Male", 70, 46, 56, 0.66, 1.22, 4, 1.447, -0.496],
  [62, "Male", 19, 46, 55, 2.42, 1.2, 1, -1.111, -0.605],
  [63, "Female", 67, 47, 52, 0.7, 1.11, 4, 1.403, -0.459],
  [64, "Female", 54, 47, 59, 0.87, 1.26, 4, 0.552, -0.497],
  [65, "Male", 63, 48, 51, 0.76, 1.06, 4, 1.225, -0.428],
  [66, "Male", 18, 48, 59, 2.67, 1.23, 1, -1.275, -0.537],
  [67, "Female", 43, 48, 50, 1.12, 1.04, 4, 0.239, -0.47],
  [68, "Female", 68, 48, 48, 0.71, 1.0, 4, 1.561, -0.413],
  [69, "Male", 19, 48, 59, 2.53, 1.23, 1, -1.225, -0.535],
  [70, "Female", 32, 48, 47, 1.5, 0.98, 1, -0.237, -0.489],
  [71, "Male", 70, 49, 55, 0.7, 1.12, 4, 1.469, -0.38],
  [72, "Female", 47, 49, 42, 1.04, 0.86, 4, 0.659, -0.411],
  [73, "Female", 60, 50, 49, 0.83, 0.98, 4, 1.124, -0.355],
  [74, "Female", 60, 50, 56, 0.83, 1.12, 4, 0.933, -0.365],
  [75, "Male", 59, 54, 47, 0.92, 0.87, 4, 1.121, -0.202],
  [76, "Male", 26, 54, 54, 2.08, 1.0, 1, -0.744, -0.283],
  [77, "Female", 45, 54, 53, 1.2, 0.98, 4, 0.247, -0.241],
  [78, "Male", 40, 54, 48, 1.35, 0.89, 4, 0.131, -0.244],
  [79, "Female", 23, 54, 52, 2.35, 0.96, 1, -0.841, -0.287],
  [80, "Female", 49, 54, 42, 1.1, 0.78, 4, 0.751, -0.216],
  [81, "Male", 57, 54, 51, 0.95, 0.94, 4, 0.91, -0.212],
  [82, "Male", 38, 54, 55, 1.42, 1.02, 1, -0.163, -0.259],
  [83, "Male", 67, 54, 41, 0.81, 0.76, 4, 1.691, -0.176],
  [84, "Female", 46, 54, 44, 1.17, 0.81, 4, 0.544, -0.226],
  [85, "Female", 21, 54, 57, 2.57, 1.06, 1, -1.079, -0.299],
  [86, "Male", 48, 54, 46, 1.12, 0.85, 4, 0.591, -0.224],
  [87, "Female", 55, 57, 58, 1.04, 1.02, 4, 0.611, -0.112],
  [88, "Female", 22, 57, 55, 2.59, 0.96, 1, -0.979, -0.179],
  [89, "Female", 34, 58, 60, 1.71, 1.03, 1, -0.51, -0.122],
  [90, "Female", 50, 58, 46, 1.16, 0.79, 4, 0.685, -0.067],
  [91, "Female", 68, 59, 55, 0.87, 0.93, 4, 1.349, -0.003],
  [92, "Male", 18, 59, 41, 3.28, 0.69, 1, -0.802, -0.091],
  [93, "Male", 48, 60, 49, 1.25, 0.82, 4, 0.498, 0.0],
  [94, "Female", 40, 60, 40, 1.5, 0.67, 4, 0.339, -0.004],
  [95, "Female", 32, 60, 42, 1.88, 0.7, 1, -0.121, -0.024],
  [96, "Male", 24, 60, 52, 2.5, 0.87, 1, -0.801, -0.056],
  [97, "Female", 47, 60, 47, 1.28, 0.78, 4, 0.502, 0.001],
  [98, "Female", 27, 60, 50, 2.22, 0.83, 1, -0.594, -0.047],
  [99, "Male", 48, 61, 42, 1.27, 0.69, 4, 0.688, 0.049],
  [100, "Male", 20, 61, 49, 3.05, 0.8, 1, -0.924, -0.022],
  [101, "Female", 23, 62, 41, 2.7, 0.66, 1, -0.554, 0.034],
  [102, "Female", 49, 62, 48, 1.27, 0.77, 4, 0.572, 0.08],
  [103, "Male", 67, 62, 59, 0.93, 0.95, 4, 1.183, 0.103],
  [104, "Male", 26, 62, 55, 2.38, 0.89, 1, -0.786, 0.02],
  [105, "Male", 49, 62, 56, 1.27, 0.9, 4, 0.353, 0.068],
  [106, "Female", 21, 62, 42, 2.95, 0.68, 1, -0.683, 0.028],
  [107, "Female", 66, 63, 50, 0.95, 0.79, 4, 1.377, 0.152],
  [108, "Male", 54, 63, 46, 1.17, 0.73, 4, 0.879, 0.132],
  [109, "Male", 68, 63, 43, 0.93, 0.68, 4, 1.671, 0.167],
  [110, "Male", 66, 63, 48, 0.95, 0.76, 4, 1.432, 0.155],
  [111, "Male", 65, 63, 52, 0.97, 0.83, 4, 1.272, 0.147],
  [112, "Female", 19, 63, 54, 3.32, 0.86, 1, -1.115, 0.045],
  [113, "Female", 38, 64, 42, 1.68, 0.66, 3, 0.175, 0.141],
  [114, "Male", 19, 64, 46, 3.37, 0.72, 1, -0.897, 0.094],
  [115, "Female", 18, 65, 48, 3.61, 0.74, 1, -1.005, 0.127],
  [116, "Female", 19, 65, 50, 3.42, 0.77, 1, -1.009, 0.127],
  [117, "Female", 63, 65, 43, 1.03, 0.66, 4, 1.414, 0.232],
  [118, "Female", 49, 65, 59, 1.33, 0.91, 4, 0.265, 0.178],
  [119, "Female", 51, 67, 43, 1.31, 0.64, 4, 0.802, 0.282],
  [120, "Female", 50, 67, 57, 1.34, 0.85, 4, 0.367, 0.26],
  [121, "Male", 27, 67, 56, 2.48, 0.84, 1, -0.772, 0.211],
  [122, "Female", 38, 67, 40, 1.76, 0.6, 3, 0.225, 0.259],
  [123, "Female", 40, 69, 58, 1.72, 0.84, 2, -0.171, 0.313],
  [124, "Male", 39, 69, 91, 1.77, 1.32, 2, -1.126, 0.262],
  [125, "Female", 23, 70, 29, 3.04, 0.41, 3, -0.24, 0.357],
  [126, "Female", 31, 70, 77, 2.26, 1.1, 2, -1.15, 0.304],
  [127, "Male", 43, 71, 35, 1.65, 0.49, 3, 0.608, 0.429],
  [128, "Male", 40, 71, 95, 1.78, 1.34, 2, -1.189, 0.335],
  [129, "Male", 59, 71, 11, 1.2, 0.15, 3, 2.077, 0.499],
  [130, "Male", 38, 71, 75, 1.87, 1.06, 2, -0.742, 0.36],
  [131, "Male", 47, 71, 9, 1.51, 0.13, 3, 1.524, 0.476],
  [132, "Male", 39, 71, 75, 1.82, 1.06, 2, -0.691, 0.362],
  [133, "Female", 25, 72, 34, 2.88, 0.47, 3, -0.279, 0.43],
  [134, "Female", 31, 72, 71, 2.32, 0.99, 2, -0.989, 0.389],
  [135, "Male", 20, 73, 5, 3.65, 0.07, 3, 0.261, 0.5],
  [136, "Female", 29, 73, 88, 2.52, 1.21, 2, -1.558, 0.398],
  [137, "Female", 44, 73, 7, 1.66, 0.1, 3, 1.423, 0.549],
  [138, "Male", 32, 73, 73, 2.28, 1.0, 2, -0.995, 0.426],
  [139, "Male", 19, 74, 10, 3.89, 0.14, 3, 0.071, 0.528],
  [140, "Female", 35, 74, 72, 2.11, 0.97, 2, -0.817, 0.472],
  [141, "Female", 57, 75, 5, 1.32, 0.07, 3, 2.133, 0.656],
  [142, "Male", 32, 75, 93, 2.34, 1.24, 2, -1.547, 0.473],
  [143, "Female", 28, 76, 40, 2.71, 0.53, 3, -0.299, 0.58],
  [144, "Female", 32, 76, 87, 2.38, 1.14, 2, -1.384, 0.52],
  [145, "Male", 25, 77, 12, 3.08, 0.16, 3, 0.315, 0.653],
  [146, "Male", 28, 77, 97, 2.75, 1.26, 2, -1.863, 0.535],
  [147, "Male", 48, 77, 36, 1.6, 0.47, 3, 0.823, 0.667],
  [148, "Female", 32, 77, 74, 2.41, 0.96, 2, -1.03, 0.577],
  [149, "Female", 34, 78, 22, 2.29, 0.28, 3, 0.495, 0.696],
  [150, "Male", 34, 78, 90, 2.29, 1.15, 2, -1.369, 0.596],
  [151, "Male", 43, 78, 17, 1.81, 0.22, 3, 1.089, 0.723],
  [152, "Male", 39, 78, 88, 2.0, 1.13, 2, -1.061, 0.61],
  [153, "Female", 44, 78, 20, 1.77, 0.26, 3, 1.057, 0.72],
  [154, "Female", 38, 78, 76, 2.05, 0.97, 2, -0.782, 0.625],
  [155, "Female", 47, 78, 16, 1.66, 0.21, 3, 1.319, 0.733],
  [156, "Female", 27, 78, 89, 2.89, 1.14, 2, -1.696, 0.582],
  [157, "Male", 37, 78, 1, 2.11, 0.01, 3, 1.223, 0.733],
  [158, "Female", 30, 78, 78, 2.6, 1.0, 2, -1.243, 0.605],
  [159, "Male", 34, 78, 1, 2.29, 0.01, 3, 1.071, 0.727],
  [160, "Female", 30, 78, 73, 2.6, 0.94, 2, -1.106, 0.612],
  [161, "Female", 56, 79, 35, 1.41, 0.44, 4, 1.252, 0.762],
  [162, "Female", 29, 79, 83, 2.72, 1.05, 2, -1.432, 0.634],
  [163, "Male", 19, 81, 5, 4.26, 0.06, 3, 0.195, 0.803],
  [164, "Female", 31, 81, 93, 2.61, 1.15, 2, -1.609, 0.7],
  [165, "Male", 50, 85, 26, 1.7, 0.31, 3, 1.184, 0.991],
  [166, "Female", 36, 85, 75, 2.36, 0.88, 2, -0.869, 0.889],
  [167, "Male", 42, 86, 20, 2.05, 0.23, 3, 0.941, 1.021],
  [168, "Female", 33, 86, 95, 2.61, 1.1, 2, -1.571, 0.892],
  [169, "Female", 36, 87, 27, 2.42, 0.31, 3, 0.443, 1.036],
  [170, "Male", 32, 87, 63, 2.72, 0.72, 2, -0.747, 0.974],
  [171, "Male", 40, 87, 13, 2.17, 0.15, 3, 1.03, 1.065],
  [172, "Male", 28, 87, 75, 3.11, 0.86, 2, -1.278, 0.948],
  [173, "Male", 36, 87, 10, 2.42, 0.11, 3, 0.909, 1.061],
  [174, "Male", 36, 87, 92, 2.42, 1.06, 2, -1.339, 0.941],
  [175, "Female", 52, 88, 13, 1.69, 0.15, 3, 1.636, 1.129],
  [176, "Female", 30, 88, 86, 2.93, 0.98, 2, -1.48, 0.975],
  [177, "Male", 58, 88, 15, 1.52, 0.17, 3, 1.886, 1.139],
  [178, "Male", 27, 88, 69, 3.26, 0.78, 2, -1.166, 0.993],
  [179, "Male", 59, 93, 14, 1.58, 0.15, 3, 1.954, 1.333],
  [180, "Male", 35, 93, 90, 2.66, 0.97, 2, -1.346, 1.17],
  [181, "Female", 37, 97, 32, 2.62, 0.33, 3, 0.338, 1.412],
  [182, "Female", 32, 97, 86, 3.03, 0.89, 2, -1.396, 1.322],
  [183, "Male", 46, 98, 15, 2.13, 0.15, 3, 1.259, 1.494],
  [184, "Female", 29, 98, 88, 3.38, 0.9, 2, -1.604, 1.351],
  [185, "Female", 41, 99, 39, 2.41, 0.39, 3, 0.346, 1.487],
  [186, "Male", 30, 99, 97, 3.3, 0.98, 2, -1.802, 1.378],
  [187, "Female", 54, 101, 24, 1.87, 0.24, 3, 1.412, 1.613],
  [188, "Male", 28, 101, 68, 3.61, 0.67, 2, -1.112, 1.492],
  [189, "Female", 41, 103, 17, 2.51, 0.17, 3, 0.941, 1.671],
  [190, "Female", 36, 103, 85, 2.86, 0.83, 2, -1.176, 1.561],
  [191, "Female", 34, 103, 23, 3.03, 0.22, 3, 0.422, 1.647],
  [192, "Female", 32, 103, 69, 3.22, 0.67, 2, -0.94, 1.576],
  [193, "Male", 33, 113, 8, 3.42, 0.07, 3, 0.764, 2.048],
  [194, "Female", 38, 113, 91, 2.97, 0.81, 2, -1.258, 1.938],
  [195, "Female", 47, 120, 16, 2.55, 0.13, 3, 1.242, 2.334],
  [196, "Female", 35, 120, 79, 3.43, 0.66, 2, -1.094, 2.216],
  [197, "Female", 45, 126, 28, 2.8, 0.22, 3, 0.8, 2.541],
  [198, "Male", 32, 126, 74, 3.94, 0.59, 2, -1.12, 2.445],
  [199, "Male", 32, 137, 18, 4.28, 0.13, 3, 0.395, 2.947],
  [200, "Male", 30, 137, 83, 4.57, 0.61, 2, -1.488, 2.847],
];

const CURVE_POINTS = [
  { k: 2, wcss: 389.39, sil: 0.3355 },
  { k: 3, wcss: 295.21, sil: 0.3578 },
  { k: 4, wcss: 205.23, sil: 0.404 },
  { k: 5, wcss: 168.25, sil: 0.4166 },
  { k: 6, wcss: 133.87, sil: 0.4284 },
  { k: 7, wcss: 117.01, sil: 0.4172 },
  { k: 8, wcss: 103.87, sil: 0.4082 },
  { k: 9, wcss: 93.09, sil: 0.4177 },
  { k: 10, wcss: 82.39, sil: 0.4066 },
];

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.ov-root { font-family: ${FONT}; -webkit-font-smoothing: antialiased; }
.ov-panel { box-shadow: 0 1px 2px rgba(16,26,58,.04), 0 18px 40px -28px rgba(30,41,99,.28); }
.ov-lift { transition: transform .22s cubic-bezier(.22,1,.36,1), box-shadow .22s ease, border-color .22s ease; }
.ov-lift:hover { transform: translateY(-3px); box-shadow: 0 2px 4px rgba(16,26,58,.04), 0 24px 48px -26px rgba(55,48,163,.35); }
@keyframes ovFade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.ov-fade { animation: ovFade .32s cubic-bezier(.22,1,.36,1) both; }
@keyframes ovPop { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
.ov-tip { animation: ovPop .14s ease-out both; transform-box: fill-box; transform-origin: center bottom; }
@keyframes ovShimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
.ov-skel { background: linear-gradient(90deg, #EEF1F7 0%, #F8F9FD 50%, #EEF1F7 100%); background-size: 800px 100%; animation: ovShimmer 1.3s linear infinite; }
.ov-scroll { scrollbar-width: none; }
.ov-scroll::-webkit-scrollbar { display: none; }
@media (max-width: 640px) {
  .ov-main-tabs {
    flex-wrap: wrap !important;
    overflow-x: visible !important;
    gap: 6px !important;
    padding: 8px !important;
  }
  .ov-main-tabs > button {
    flex: 1 1 calc(50% - 6px);
    justify-content: center;
    padding: 9px 10px !important;
    font-size: 11.5px !important;
    border: 1px solid var(--line, #E4E8F1);
    background: #F8F9FD;
  }
  .ov-sub-tabs {
    flex-wrap: wrap !important;
    overflow-x: visible !important;
    gap: 6px !important;
    padding: 6px !important;
  }
  .ov-sub-tabs > button {
    flex: 1 1 calc(50% - 6px);
    justify-content: center;
    text-align: center;
    padding: 8px 8px !important;
    font-size: 11px !important;
  }
}
.ov-root button:focus-visible, .ov-root [tabindex]:focus-visible { outline: 2px solid ${T.brand}; outline-offset: 2px; }
.ov-dot { transition: r .15s ease, fill-opacity .15s ease; }
@media (prefers-reduced-motion: reduce) { .ov-root *, .ov-root *::before, .ov-root *::after { animation: none !important; transition: none !important; } }
`;

function downloadMallCsv(rows) {
  const headers = [
    "CustomerID",
    "Gender",
    "Age",
    "Annual Income (k$)",
    "Spending Score (1-100)",
    "Income_per_Age",
    "Spending_Income_Ratio",
    "Spending_Tier",
    "Income_Tier",
    "KMeans_Cluster",
    "PC1",
    "PC2",
  ];
  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.gender,
        r.age,
        r.income,
        r.spend,
        r.incomePerAge,
        r.spendingRatio,
        `"${r.spendingTier}"`,
        `"${r.incomeTier}"`,
        r.cluster,
        r.pc1,
        r.pc2,
      ].join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "Mall_Customers_2.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildHistogramBins(values, binCount = 15) {
  if (!values.length) return [];
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  if (minVal === maxVal) {
    return [{ label: minVal.toFixed(1), count: values.length }];
  }
  const step = (maxVal - minVal) / binCount;
  return Array.from({ length: binCount }, (_, idx) => {
    const lo = minVal + idx * step;
    const hi = lo + step;
    const count = values.filter((v) =>
      idx === binCount - 1 ? v >= lo && v <= hi : v >= lo && v < hi,
    ).length;
    return {
      label: hi.toFixed(1),
      count,
      lo: lo.toFixed(2),
      hi: hi.toFixed(2),
    };
  });
}

function Panel({ children, className = "", style }) {
  return (
    <div
      style={{ backgroundColor: T.card, borderColor: T.border, ...style }}
      className={`ov-panel rounded-3xl border ${className}`}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, sub, accent = T.brand }) {
  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <span
          style={{ backgroundColor: `${accent}14`, color: accent }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl"
        >
          <Icon size={18} />
        </span>
      )}
      <div className="min-w-0">
        <h2
          style={{ color: T.ink }}
          className="text-base font-extrabold tracking-tight sm:text-lg"
        >
          {title}
        </h2>
        {sub && (
          <p
            style={{ color: T.muted }}
            className="mt-0.5 text-xs leading-relaxed sm:text-[13px]"
          >
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

function SvgTip({ x, y, lines, minX, maxX, accent = T.brand }) {
  const w = Math.max(...lines.map((l) => String(l).length)) * 6.2 + 26;
  const h = lines.length * 15 + 14;
  const tx = Math.min(Math.max(x - w / 2, minX), maxX - w);
  const ty = Math.max(y - h - 12, 2);
  return (
    <g pointerEvents="none" className="ov-tip">
      <rect
        x={tx}
        y={ty + 2}
        width={w}
        height={h}
        rx="10"
        fill="#101A3A"
        opacity="0.12"
      />
      <rect x={tx} y={ty} width={w} height={h} rx="10" fill="#101A3A" />
      <rect
        x={tx + 9}
        y={ty + 9}
        width="3"
        height={h - 18}
        rx="1.5"
        fill={accent}
      />
      {lines.map((l, i) => (
        <text
          key={i}
          x={tx + 19}
          y={ty + 19 + i * 15}
          fontSize="11"
          fontWeight={i === 0 ? 700 : 500}
          fill={i === 0 ? "#FFFFFF" : "#C9D1F5"}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

function HoverDetail({ lines, accent = T.brand, placeholder }) {
  const active = Boolean(lines && lines.length);
  return (
    <div
      style={{
        backgroundColor: active ? T.card : "transparent",
        borderColor: active ? `${accent}55` : T.border,
      }}
      className="mt-3 flex min-h-[46px] flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-dashed px-4 py-2.5 text-xs transition-colors duration-150"
    >
      {active ? (
        <>
          <span
            style={{ backgroundColor: accent }}
            className="h-6 w-1 shrink-0 rounded-full"
          />
          {lines.map((l, i) => (
            <span
              key={i}
              style={{ color: i === 0 ? T.ink : T.muted }}
              className={`tabular-nums ${i === 0 ? "font-extrabold" : "font-semibold"}`}
            >
              {l}
            </span>
          ))}
        </>
      ) : (
        <span
          style={{ color: T.muted }}
          className="w-full text-center text-[11px]"
        >
          {placeholder}
        </span>
      )}
    </div>
  );
}

function HistogramWithKde({
  title,
  xLabel,
  yLabel,
  bins,
  barFill,
  lineStroke,
}) {
  const [hover, setHover] = useState(null);
  const width = 620;
  const height = 280;
  const padL = 52;
  const padR = 20;
  const padT = 26;
  const padB = 48;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const rawMax = Math.max(1, ...bins.map((b) => b.count));
  const maxY = Math.max(5, Math.ceil((rawMax * 1.15) / 5) * 5);
  const yTicks = [0, Math.round(maxY * 0.33), Math.round(maxY * 0.66), maxY];
  const barSlot = plotW / Math.max(1, bins.length);
  const barW = barSlot * 0.78;
  const base = padT + plotH;
  const gid = `hist-${xLabel}`;

  const centers = bins.map((b, i) => ({
    x: padL + i * barSlot + barSlot / 2,
    y: base - (b.count / maxY) * plotH,
    ...b,
  }));

  const kdePath = centers
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = centers[i - 1];
      const midX = ((prev.x + pt.x) / 2).toFixed(1);
      const midY = ((prev.y + pt.y) / 2).toFixed(1);
      return `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${midY}`;
    })
    .join(" ");
  const areaPath = centers.length
    ? `${kdePath} L ${centers[centers.length - 1].x.toFixed(1)} ${base} L ${centers[0].x.toFixed(1)} ${base} Z`
    : "";
  const h = hover !== null ? centers[hover] : null;

  return (
    <div
      style={{ backgroundColor: T.subtle, borderColor: T.border }}
      className="rounded-3xl border p-4 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3
          style={{ color: T.ink }}
          className="text-sm font-extrabold sm:text-base"
        >
          {title}
        </h3>
        <span
          style={{ backgroundColor: `${lineStroke}14`, color: lineStroke }}
          className="rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums"
        >
          {h ? `${h.lo} – ${h.hi}: ${h.count}` : `${bins.length} bins`}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-64 w-full sm:h-72"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`${gid}-bar`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={barFill} stopOpacity="1" />
            <stop offset="100%" stopColor={barFill} stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={`${gid}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineStroke} stopOpacity="0.16" />
            <stop offset="100%" stopColor={lineStroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((t) => {
          const y = base - (t / maxY) * plotH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={T.grid}
                strokeWidth="1"
              />
              <text
                x={padL - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fill={T.muted}
              >
                {t}
              </text>
            </g>
          );
        })}

        {centers.map((c, idx) => {
          const bh = Math.max(2, (c.count / maxY) * plotH);
          const x = padL + idx * barSlot + (barSlot - barW) / 2;
          const active = hover === idx;
          return (
            <g
              key={`${c.label}-${idx}`}
              onMouseEnter={() => setHover(idx)}
              className="cursor-pointer"
            >
              <rect
                x={padL + idx * barSlot}
                y={padT}
                width={barSlot}
                height={plotH}
                fill={active ? `${lineStroke}0D` : "transparent"}
              />
              <rect
                x={x}
                y={base - bh}
                width={barW}
                height={bh}
                rx="4"
                fill={`url(#${gid}-bar)`}
                opacity={hover === null || active ? 1 : 0.45}
                style={{ transition: "opacity .15s ease" }}
              />
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gid}-area)`} pointerEvents="none" />
        <path
          d={kdePath}
          fill="none"
          stroke={lineStroke}
          strokeWidth="2.6"
          strokeLinecap="round"
          pointerEvents="none"
        />

        {centers
          .filter((_, i) => i % 2 === 0 || i === centers.length - 1)
          .map((c, idx) => (
            <text
              key={`${c.label}-tick-${idx}`}
              x={c.x}
              y={base + 17}
              textAnchor="middle"
              fontSize="10.5"
              fill={T.muted}
            >
              {c.label}
            </text>
          ))}

        <line
          x1={padL}
          y1={base}
          x2={padL + plotW}
          y2={base}
          stroke={T.axis}
          strokeWidth="1.2"
        />

        {h && (
          <>
            <circle
              cx={h.x}
              cy={h.y}
              r="5"
              fill="#FFFFFF"
              stroke={lineStroke}
              strokeWidth="2.4"
              pointerEvents="none"
            />
            <SvgTip
              x={h.x}
              y={h.y}
              lines={[`${h.count} customers`, `${xLabel} ~${h.label}`]}
              minX={padL}
              maxX={padL + plotW}
              accent={lineStroke}
            />
          </>
        )}

        <text
          x={padL + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.text}
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.text}
          transform={`rotate(-90, 14, ${padT + plotH / 2})`}
        >
          {yLabel}
        </text>
      </svg>
      <p style={{ color: T.muted }} className="mt-1 text-center text-[11px]">
        Hover bars to inspect bin counts
      </p>
    </div>
  );
}

function TierBarChart({ title, xLabel, yLabel, items }) {
  const [hover, setHover] = useState(null);
  const width = 620;
  const height = 280;
  const padL = 52;
  const padR = 20;
  const padT = 30;
  const padB = 48;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const base = padT + plotH;
  const rawMax = Math.max(1, ...items.map((i) => i.count));
  const maxY = Math.max(10, Math.ceil((rawMax * 1.15) / 10) * 10);
  const total = items.reduce((s, i) => s + i.count, 0) || 1;
  const yTicks = [
    0,
    Math.round(maxY * 0.25),
    Math.round(maxY * 0.5),
    Math.round(maxY * 0.75),
    maxY,
  ];
  const slotW = plotW / Math.max(1, items.length);
  const barW = Math.min(110, slotW * 0.56);

  return (
    <div
      style={{ backgroundColor: T.subtle, borderColor: T.border }}
      className="rounded-3xl border p-4 sm:p-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3
          style={{ color: T.ink }}
          className="text-sm font-extrabold sm:text-base"
        >
          {title}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {items.map((it, idx) => (
            <span
              key={it.name}
              onMouseEnter={() => setHover(idx)}
              onMouseLeave={() => setHover(null)}
              style={{
                backgroundColor: hover === idx ? `${it.color}40` : T.card,
                borderColor: hover === idx ? it.color : T.border,
                color: T.text,
              }}
              className="inline-flex cursor-default items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tabular-nums transition"
            >
              <span
                style={{ backgroundColor: it.color }}
                className="h-2 w-2 rounded-full"
              />
              {Math.round((it.count / total) * 100)}%
            </span>
          ))}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-64 w-full sm:h-72"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          {items.map((it, idx) => (
            <linearGradient
              key={it.name}
              id={`tier-${xLabel}-${idx}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={it.color} stopOpacity="1" />
              <stop offset="100%" stopColor={it.color} stopOpacity="0.6" />
            </linearGradient>
          ))}
        </defs>

        {yTicks.map((t) => {
          const y = base - (t / maxY) * plotH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={T.grid}
                strokeWidth="1"
              />
              <text
                x={padL - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fill={T.muted}
              >
                {t}
              </text>
            </g>
          );
        })}

        {items.map((item, idx) => {
          const bh = (item.count / maxY) * plotH;
          const cx = padL + idx * slotW + slotW / 2;
          const active = hover === idx;
          return (
            <g
              key={item.name}
              onMouseEnter={() => setHover(idx)}
              className="cursor-pointer"
            >
              <rect
                x={padL + idx * slotW}
                y={padT}
                width={slotW}
                height={plotH}
                fill="transparent"
              />
              <rect
                x={cx - barW / 2}
                y={base - bh}
                width={barW}
                height={bh}
                rx="12"
                fill={`url(#tier-${xLabel}-${idx})`}
                stroke={active ? T.ink : "none"}
                strokeOpacity="0.25"
                strokeWidth="1.5"
                opacity={hover === null || active ? 1 : 0.5}
                style={{ transition: "opacity .15s ease" }}
              />
              <text
                x={cx}
                y={base - bh - 9}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={T.ink}
              >
                {item.count}
              </text>
              <text
                x={cx}
                y={base + 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight={active ? 800 : 600}
                fill={active ? T.ink : T.muted}
              >
                {item.name}
              </text>
            </g>
          );
        })}

        <line
          x1={padL}
          y1={base}
          x2={padL + plotW}
          y2={base}
          stroke={T.axis}
          strokeWidth="1.2"
        />

        {hover !== null && items[hover] && (
          <SvgTip
            x={padL + hover * slotW + slotW / 2}
            y={base - (items[hover].count / maxY) * plotH}
            lines={[
              items[hover].name,
              `Count: ${items[hover].count}`,
              `Share: ${Math.round((items[hover].count / total) * 100)}%`,
            ]}
            minX={padL}
            maxX={padL + plotW}
            accent={items[hover].color}
          />
        )}

        <text
          x={padL + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.text}
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={T.text}
          transform={`rotate(-90, 14, ${padT + plotH / 2})`}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}

function IncomeVsSpendingScatter({ points }) {
  const [hoverTier, setHoverTier] = useState(null);
  const [hoverPt, setHoverPt] = useState(null);
  const width = 760;
  const height = 350;
  const padL = 54;
  const padR = 162;
  const padT = 28;
  const padB = 48;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const xTicks = [20, 40, 60, 80, 100, 120, 140];
  const yTicks = [0, 20, 40, 60, 80, 100];

  const tierStyle = {
    "Low Spender": "#3B82F6",
    "High Spender": "#F97316",
    "Moderate Spender": "#10B981",
  };

  const tierCounts = useMemo(() => {
    const m = {};
    for (const p of points) m[p.spendingTier] = (m[p.spendingTier] || 0) + 1;
    return m;
  }, [points]);

  const sx = (v) => padL + ((v - 10) / 135) * plotW;
  const sy = (v) => padT + plotH - (v / 105) * plotH;

  return (
    <Panel className="p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle
          icon={ScatterChart}
          title="Income vs Spending Score by Spending Tier"
          accent="#F97316"
        />
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(tierStyle).map(([label, col]) => (
            <button
              key={label}
              type="button"
              onMouseEnter={() => setHoverTier(label)}
              onMouseLeave={() => setHoverTier(null)}
              onFocus={() => setHoverTier(label)}
              onBlur={() => setHoverTier(null)}
              style={{
                backgroundColor: hoverTier === label ? `${col}18` : T.card,
                borderColor: hoverTier === label ? col : T.border,
                color: T.text,
              }}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition"
            >
              <span
                style={{ backgroundColor: col }}
                className="h-2.5 w-2.5 rounded-full"
              />
              {label}
              <span style={{ color: T.muted }} className="tabular-nums">
                {tierCounts[label] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div
        style={{ backgroundColor: T.subtle, borderColor: T.border }}
        className="rounded-2xl border p-2 sm:p-4"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-72 w-full sm:h-96"
          onMouseLeave={() => setHoverPt(null)}
        >
          {yTicks.map((t) => (
            <g key={t}>
              <line
                x1={padL}
                y1={sy(t)}
                x2={padL + plotW}
                y2={sy(t)}
                stroke={T.grid}
                strokeWidth="1"
              />
              <text
                x={padL - 10}
                y={sy(t) + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fill={T.muted}
              >
                {t}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <g key={t}>
              <line
                x1={sx(t)}
                y1={padT}
                x2={sx(t)}
                y2={padT + plotH}
                stroke={T.grid}
                strokeWidth="1"
              />
              <text
                x={sx(t)}
                y={padT + plotH + 17}
                textAnchor="middle"
                fontSize="10.5"
                fill={T.muted}
              >
                {t}
              </text>
            </g>
          ))}

          {points.map((pt, idx) => {
            const col = tierStyle[pt.spendingTier] || "#3B82F6";
            const dim = hoverTier !== null && hoverTier !== pt.spendingTier;
            const on = hoverPt === idx;
            return (
              <circle
                key={idx}
                cx={sx(pt.income)}
                cy={sy(pt.spend)}
                r={on ? 7 : hoverTier === pt.spendingTier ? 5.2 : 4.4}
                fill={col}
                fillOpacity={dim ? 0.15 : 0.88}
                stroke="#FFFFFF"
                strokeWidth={on ? 2 : 1}
                onMouseEnter={() => setHoverPt(idx)}
                className="ov-dot cursor-pointer"
              ></circle>
            );
          })}

          <polyline
            fill="none"
            stroke={T.axis}
            strokeWidth="1.2"
            points={`${padL},${padT} ${padL},${padT + plotH} ${padL + plotW},${padT + plotH}`}
          />

          <g transform={`translate(${padL + plotW + 22}, ${padT + 60})`}>
            <rect
              x="-12"
              y="-20"
              width="142"
              height="86"
              rx="12"
              fill={T.card}
              stroke={T.border}
            />
            <text x="0" y="0" fontSize="11" fontWeight="800" fill={T.ink}>
              Spending_Tier
            </text>
            {Object.entries(tierStyle).map(([label, col], idx) => (
              <g
                key={label}
                transform={`translate(0, ${20 + idx * 19})`}
                onMouseEnter={() => setHoverTier(label)}
                onMouseLeave={() => setHoverTier(null)}
                className="cursor-pointer"
              >
                <circle cx="5" cy="-3.5" r="4.6" fill={col} />
                <text
                  x="16"
                  y="0"
                  fontSize="10.5"
                  fontWeight={hoverTier === label ? 800 : 500}
                  fill={T.text}
                >
                  {label}
                </text>
              </g>
            ))}
          </g>

          <text
            x={padL + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={T.text}
          >
            Annual Income (k$)
          </text>
          <text
            x={14}
            y={padT + plotH / 2}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={T.text}
            transform={`rotate(-90, 14, ${padT + plotH / 2})`}
          >
            Spending Score (1-100)
          </text>
        </svg>
        <HoverDetail
          lines={
            hoverPt !== null && points[hoverPt]
              ? [
                  points[hoverPt].spendingTier,
                  `Income: ${points[hoverPt].income}k$`,
                  `Spend: ${points[hoverPt].spend}`,
                ]
              : null
          }
          accent={
            hoverPt !== null && points[hoverPt]
              ? tierStyle[points[hoverPt].spendingTier]
              : T.brand
          }
          placeholder="Hover a point to see its details"
        />
      </div>
    </Panel>
  );
}

function SegToggle({ options, value, onChange }) {
  return (
    <div
      style={{ backgroundColor: T.subtle, borderColor: T.border }}
      className="inline-flex flex-wrap items-center gap-1 rounded-2xl border p-1"
    >
      {options.map((o) => {
        const Icon = o.icon;
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            style={
              on
                ? {
                    background: `linear-gradient(135deg, ${T.brand}, #6366F1)`,
                    color: "#FFFFFF",
                    boxShadow: "0 6px 16px -8px rgba(79,70,229,.7)",
                  }
                : { color: T.text }
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition hover:bg-white"
          >
            {Icon && <Icon size={13} />}
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function GhostButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: T.card, borderColor: T.border, color: T.ink }}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:-translate-y-px hover:border-indigo-300 hover:shadow-sm active:translate-y-0"
    >
      {children}
    </button>
  );
}

function InteractiveKMeansScatterSection({ rows }) {
  const containerRef = useRef(null);
  const [viewMode, setViewMode] = useState("scatter");
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [isolatedCluster, setIsolatedCluster] = useState(null);
  const [hiddenClusters, setHiddenClusters] = useState({});
  const [selectedPointId, setSelectedPointId] = useState(null);
  const [hoveredPointId, setHoveredPointId] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function toggleFullscreen() {
    try {
      if (
        !document.fullscreenElement &&
        containerRef.current?.requestFullscreen
      ) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }

  const clusterCounts = useMemo(() => {
    const map = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const r of rows) map[r.cluster] = (map[r.cluster] || 0) + 1;
    return map;
  }, [rows]);

  const allHidden = KMEANS_CLUSTERS.every((c) => Boolean(hiddenClusters[c.id]));

  function handleHideAll() {
    setIsolatedCluster(null);
    if (allHidden) setHiddenClusters({});
    else setHiddenClusters({ 0: true, 1: true, 2: true, 3: true, 4: true });
  }

  function handleLegendClick(clusterId) {
    setHiddenClusters((prev) => ({ ...prev, [clusterId]: false }));
    setIsolatedCluster((prev) => (prev === clusterId ? null : clusterId));
  }

  function handleToggleHideSingle(e, clusterId) {
    e.stopPropagation();
    if (isolatedCluster === clusterId) setIsolatedCluster(null);
    setHiddenClusters((prev) => ({ ...prev, [clusterId]: !prev[clusterId] }));
  }

  function isClusterVisible(clusterId) {
    if (hiddenClusters[clusterId]) return false;
    if (isolatedCluster !== null) return isolatedCluster === clusterId;
    return true;
  }

  const visiblePoints = useMemo(
    () => rows.filter((r) => isClusterVisible(r.cluster)),
    [rows, hiddenClusters, isolatedCluster],
  );

  const inspectedPoint = useMemo(() => {
    if (selectedPointId !== null) {
      const found = visiblePoints.find((p) => p.id === selectedPointId);
      if (found) return found;
    }
    if (hoveredCluster !== null) {
      const firstInHover = visiblePoints.find(
        (p) => p.cluster === hoveredCluster,
      );
      if (firstInHover) return firstInHover;
    }
    return visiblePoints[0] || rows[0] || null;
  }, [selectedPointId, hoveredCluster, visiblePoints, rows]);

  const width = 560;
  const height = 350;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const xMin = -2.4;
  const xMax = 2.9;
  const yMin = -2.1;
  const yMax = 3.2;
  const xTicks = [-2.4, -1.1, 0.3, 1.6, 2.9];
  const yTicks = [-2.1, -0.7, 0.6, 1.9, 3.2];

  const toSvgX = (pc1) => padL + ((pc1 - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (pc2) => padT + plotH - ((pc2 - yMin) / (yMax - yMin)) * plotH;

  const hoveredPoint =
    hoveredPointId !== null
      ? visiblePoints.find((p) => p.id === hoveredPointId)
      : null;
  const inspColor = inspectedPoint
    ? KMEANS_CLUSTERS[inspectedPoint.cluster]?.color || T.brand
    : T.brand;

  return (
    <section
      ref={containerRef}
      style={{
        backgroundColor: T.card,
        borderColor: T.border,
        overflowY: isFullscreen ? "auto" : undefined,
        backgroundImage:
          "radial-gradient(circle at 100% 0%, rgba(99,102,241,.06), transparent 40%)",
      }}
      className={`ov-panel rounded-3xl border p-4 sm:p-6 space-y-5 ${isFullscreen ? "fixed inset-0 z-50 rounded-none" : ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          icon={Layers}
          title="KMeans (k=5) — Interactive Cluster Scatter"
          sub="Hover a legend row to highlight a cluster; click it to isolate."
        />
        <div className="flex flex-wrap items-center gap-2">
          <GhostButton onClick={handleHideAll}>
            {allHidden ? <Eye size={13} /> : <EyeOff size={13} />}
            <span>{allHidden ? "Show All" : "Hide All"}</span>
          </GhostButton>
          <GhostButton onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span>{isFullscreen ? "Exit Full screen" : "Full screen"}</span>
          </GhostButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegToggle
          value={viewMode}
          onChange={setViewMode}
          options={[
            { id: "scatter", label: "Cluster Scatter", icon: Layers },
            { id: "explorer", label: "Point Explorer", icon: Crosshair },
          ]}
        />
        {isolatedCluster !== null && (
          <button
            type="button"
            onClick={() => setIsolatedCluster(null)}
            style={{
              backgroundColor: `${KMEANS_CLUSTERS[isolatedCluster].color}14`,
              color: KMEANS_CLUSTERS[isolatedCluster].color,
              borderColor: `${KMEANS_CLUSTERS[isolatedCluster].color}55`,
            }}
            className="ov-fade inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:opacity-80"
          >
            <span
              style={{
                backgroundColor: KMEANS_CLUSTERS[isolatedCluster].color,
              }}
              className="h-2 w-2 rounded-full"
            />
            Isolated: Cluster {isolatedCluster} (Reset)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          style={{ backgroundColor: T.subtle, borderColor: T.border }}
          className="lg:col-span-8 rounded-2xl border p-3 sm:p-4"
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className={`w-full ${isFullscreen ? "h-[62vh]" : "h-72 sm:h-96"}`}
            onMouseLeave={() => setHoveredPointId(null)}
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line
                  x1={padL}
                  y1={toSvgY(t)}
                  x2={padL + plotW}
                  y2={toSvgY(t)}
                  stroke={T.grid}
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={toSvgY(t) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill={T.muted}
                >
                  {t.toFixed(1)}
                </text>
              </g>
            ))}
            {xTicks.map((t) => (
              <g key={t}>
                <line
                  x1={toSvgX(t)}
                  y1={padT}
                  x2={toSvgX(t)}
                  y2={padT + plotH}
                  stroke={T.grid}
                  strokeWidth="1"
                />
                <text
                  x={toSvgX(t)}
                  y={padT + plotH + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill={T.muted}
                >
                  {t.toFixed(1)}
                </text>
              </g>
            ))}

            {visiblePoints.map((pt) => {
              const cId = pt.cluster;
              const dotColor = KMEANS_CLUSTERS[cId]?.color || T.brand;
              const isSelected =
                viewMode === "explorer" && inspectedPoint?.id === pt.id;
              const isHighlighted =
                hoveredCluster === cId ||
                isSelected ||
                hoveredPointId === pt.id;
              const isDimmed =
                hoveredCluster !== null && hoveredCluster !== cId;
              return (
                <circle
                  key={pt.id}
                  cx={toSvgX(pt.pc1)}
                  cy={toSvgY(pt.pc2)}
                  r={isSelected ? 7 : isHighlighted ? 5.8 : 4.4}
                  fill={dotColor}
                  fillOpacity={isDimmed ? 0.14 : 0.9}
                  stroke={isHighlighted ? "#FFFFFF" : "none"}
                  strokeWidth={isHighlighted ? 1.8 : 0}
                  onMouseEnter={() => {
                    setHoveredCluster(cId);
                    setHoveredPointId(pt.id);
                  }}
                  onMouseLeave={() => setHoveredCluster(null)}
                  onClick={() => {
                    setSelectedPointId(pt.id);
                    if (viewMode !== "explorer") setViewMode("explorer");
                  }}
                  className="ov-dot cursor-pointer"
                ></circle>
              );
            })}

            {viewMode === "explorer" &&
              inspectedPoint &&
              isClusterVisible(inspectedPoint.cluster) && (
                <circle
                  cx={toSvgX(inspectedPoint.pc1)}
                  cy={toSvgY(inspectedPoint.pc2)}
                  r="12"
                  fill="none"
                  stroke={inspColor}
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                  pointerEvents="none"
                />
              )}

            <polyline
              fill="none"
              stroke={T.axis}
              strokeWidth="1.2"
              points={`${padL},${padT} ${padL},${padT + plotH} ${padL + plotW},${padT + plotH}`}
            />

            <text
              x={padL + plotW / 2}
              y={height - 5}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={T.text}
            >
              Principal Component 1 (PC1)
            </text>
            <text
              x={13}
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={T.text}
              transform={`rotate(-90, 13, ${padT + plotH / 2})`}
            >
              Principal Component 2 (PC2)
            </text>
          </svg>
          <HoverDetail
            lines={
              hoveredPoint
                ? [
                    `ID #${hoveredPoint.id} · Cluster ${hoveredPoint.cluster}`,
                    `${hoveredPoint.gender}, Age ${hoveredPoint.age}`,
                    `Income ${hoveredPoint.income}k$`,
                    `Spend ${hoveredPoint.spend}`,
                  ]
                : null
            }
            accent={
              hoveredPoint
                ? KMEANS_CLUSTERS[hoveredPoint.cluster]?.color
                : T.brand
            }
            placeholder="Hover a point to see its details"
          />
        </div>

        <div
          style={{ backgroundColor: T.subtle, borderColor: T.border }}
          className="lg:col-span-4 flex flex-col gap-4 rounded-2xl border p-4"
        >
          {viewMode === "scatter" && (
            <div>
              <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-bold">
                <span
                  style={{ color: T.ink }}
                  className="text-xs font-extrabold"
                >
                  Legend · 5 groups
                </span>
                <span style={{ color: T.muted }}>Hover · Click to isolate</span>
              </div>

              <div className="space-y-2">
                {KMEANS_CLUSTERS.map((grp) => {
                  const isHidden = Boolean(hiddenClusters[grp.id]);
                  const isIsolated = isolatedCluster === grp.id;
                  const isHovered = hoveredCluster === grp.id;
                  const pct = Math.round(
                    ((clusterCounts[grp.id] ?? 0) / Math.max(1, rows.length)) *
                      100,
                  );
                  return (
                    <div
                      key={grp.id}
                      role="button"
                      tabIndex={0}
                      onMouseEnter={() => setHoveredCluster(grp.id)}
                      onMouseLeave={() => setHoveredCluster(null)}
                      onClick={() => handleLegendClick(grp.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleLegendClick(grp.id);
                        }
                      }}
                      style={{
                        backgroundColor: isIsolated
                          ? `${grp.color}12`
                          : isHovered
                            ? "#FFFFFF"
                            : T.card,
                        borderColor:
                          isIsolated || isHovered ? grp.color : T.border,
                        opacity: isHidden ? 0.5 : 1,
                        boxShadow:
                          isHovered || isIsolated
                            ? `0 8px 20px -14px ${grp.color}`
                            : "none",
                      }}
                      className="relative cursor-pointer overflow-hidden rounded-2xl border px-3 py-2.5 text-xs transition-all duration-200"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            style={{
                              backgroundColor: grp.color,
                              boxShadow: `0 0 0 4px ${grp.color}22`,
                            }}
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                          />
                          <span
                            style={{ color: T.ink }}
                            className="truncate font-bold"
                          >
                            {grp.name}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            style={{ color: T.ink }}
                            className="font-extrabold tabular-nums"
                          >
                            {clusterCounts[grp.id] ?? 0}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleToggleHideSingle(e, grp.id)}
                            style={{
                              backgroundColor: T.subtle,
                              borderColor: T.border,
                              color: T.text,
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition hover:bg-white"
                          >
                            {isHidden ? (
                              <>
                                <Eye size={11} />
                                <span>Show</span>
                              </>
                            ) : (
                              <>
                                <EyeOff size={11} />
                                <span>Hide</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div
                        style={{ backgroundColor: T.grid }}
                        className="mt-2 h-1 w-full overflow-hidden rounded-full"
                      >
                        <div
                          style={{
                            width: `${pct}%`,
                            backgroundColor: grp.color,
                          }}
                          className="h-full rounded-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === "explorer" && inspectedPoint && (
            <div
              style={{ backgroundColor: T.card, borderColor: `${inspColor}55` }}
              className="ov-fade space-y-3 rounded-2xl border p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ color: T.ink }}
                  className="text-xs font-extrabold"
                >
                  Point Inspector · Customer #{inspectedPoint.id}
                </span>
                <span
                  style={{
                    backgroundColor: `${inspColor}16`,
                    color: inspColor,
                  }}
                  className="rounded-full px-2 py-0.5 text-[11px] font-extrabold"
                >
                  Cluster {inspectedPoint.cluster}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {[
                  [
                    "Gender / Age",
                    `${inspectedPoint.gender}, ${inspectedPoint.age}y`,
                  ],
                  ["Income", `${inspectedPoint.income}k$`],
                  ["Spend Score", `${inspectedPoint.spend}/100`],
                  ["PC1 / PC2", `${inspectedPoint.pc1}, ${inspectedPoint.pc2}`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{ backgroundColor: T.subtle }}
                    className="rounded-xl px-2.5 py-2"
                  >
                    <div style={{ color: T.muted }}>{k}</div>
                    <strong
                      style={{ color: T.ink }}
                      className="text-xs tabular-nums"
                    >
                      {v}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {visiblePoints.slice(0, 6).map((pt) => {
                  const on = inspectedPoint.id === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedPointId(pt.id)}
                      style={
                        on
                          ? {
                              backgroundColor: T.brand,
                              color: "#FFFFFF",
                              borderColor: T.brand,
                            }
                          : {
                              backgroundColor: T.subtle,
                              color: T.text,
                              borderColor: T.border,
                            }
                      }
                      className="cursor-pointer rounded-lg border px-2 py-0.5 text-[10px] font-bold tabular-nums transition hover:-translate-y-px"
                    >
                      #{pt.id}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CurveChart({
  title,
  accessor,
  ticks,
  min,
  range,
  color,
  shape,
  tickFmt,
  hoveredK,
  setHoveredK,
  valueFmt,
}) {
  const sx = (k) => 50 + ((k - 2) / 8) * 394;
  const sy = (v) => 18 + 160 - ((v - min) / range) * 160;
  const pts = CURVE_POINTS.map((pt) => [sx(pt.k), sy(accessor(pt))]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `M ${pts[0][0]} 178 L ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} L ${pts[pts.length - 1][0]} 178 Z`;
  const sel = CURVE_POINTS.find((p) => p.k === hoveredK);
  const gid = `curve-${title.replace(/\W/g, "")}`;

  return (
    <div
      style={{ backgroundColor: T.subtle, borderColor: T.border }}
      className="rounded-3xl border p-4 sm:p-5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 style={{ color: T.ink }} className="text-sm font-extrabold">
          {title}
        </h3>
        {sel && (
          <span
            style={{ backgroundColor: `${color}16`, color }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
          >
            k={sel.k} · {valueFmt(accessor(sel))}
          </span>
        )}
      </div>
      <svg viewBox="0 0 460 210" className="h-52 w-full sm:h-56">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={50}
              y1={sy(t)}
              x2={444}
              y2={sy(t)}
              stroke={T.grid}
              strokeWidth="1"
            />
            <text
              x={42}
              y={sy(t) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill={T.muted}
            >
              {tickFmt(t)}
            </text>
          </g>
        ))}
        {sel && (
          <line
            x1={sx(sel.k)}
            y1={18}
            x2={sx(sel.k)}
            y2={178}
            stroke={color}
            strokeOpacity="0.35"
            strokeDasharray="4 4"
          />
        )}
        <path d={area} fill={`url(#${gid})`} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={line}
        />
        {CURVE_POINTS.map((pt, i) => {
          const [x, y] = pts[i];
          const isSel = pt.k === hoveredK;
          const s = isSel ? 11 : 7;
          return (
            <g
              key={pt.k}
              onMouseEnter={() => setHoveredK(pt.k)}
              onClick={() => setHoveredK(pt.k)}
              className="cursor-pointer"
            >
              <rect
                x={x - 21}
                y={18}
                width={42}
                height={180}
                fill="transparent"
              />
              {shape === "square" ? (
                <rect
                  x={x - s / 2}
                  y={y - s / 2}
                  width={s}
                  height={s}
                  rx="2"
                  fill={isSel ? "#FFFFFF" : color}
                  stroke={color}
                  strokeWidth={isSel ? 2.6 : 0}
                />
              ) : (
                <circle
                  cx={x}
                  cy={y}
                  r={isSel ? 6 : 4}
                  fill={isSel ? "#FFFFFF" : color}
                  stroke={color}
                  strokeWidth={isSel ? 2.6 : 0}
                />
              )}
              <text
                x={x}
                y={196}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isSel ? "800" : "500"}
                fill={isSel ? color : T.muted}
              >
                {pt.k}
              </text>
            </g>
          );
        })}
        <line
          x1={50}
          y1={178}
          x2={444}
          y2={178}
          stroke={T.axis}
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

export default function OverviewPage({ summary, loading, onNavigate }) {
  const [activeTab, setActiveTab] = useState("segmentation");
  const [activeGraphSubtab, setActiveGraphSubtab] = useState("income_age");
  const [hoveredK, setHoveredK] = useState(5);
  const tabPanelRef = useRef(null);

  const enrichedRows = useMemo(
    () =>
      RAW_MALL_TUPLES.map(
        ([
          id,
          gender,
          age,
          income,
          spend,
          incomePerAge,
          spendingRatio,
          cluster,
          pc1,
          pc2,
        ]) => ({
          id,
          gender,
          age,
          income,
          spend,
          incomePerAge,
          spendingRatio,
          cluster,
          pc1,
          pc2,
          spendingTier:
            spend <= 39
              ? "Low Spender"
              : spend <= 69
                ? "Moderate Spender"
                : "High Spender",
          incomeTier:
            income <= 40
              ? "Low Income"
              : income <= 80
                ? "Mid Income"
                : "High Income",
        }),
      ),
    [],
  );

  const edaMetrics = useMemo(() => {
    const spendCounts = {
      "Low Spender": 0,
      "Moderate Spender": 0,
      "High Spender": 0,
    };
    const incCounts = { "Low Income": 0, "Mid Income": 0, "High Income": 0 };
    for (const r of enrichedRows) {
      spendCounts[r.spendingTier] = (spendCounts[r.spendingTier] || 0) + 1;
      incCounts[r.incomeTier] = (incCounts[r.incomeTier] || 0) + 1;
    }
    return {
      incomePerAgeBins: buildHistogramBins(
        enrichedRows.map((r) => r.incomePerAge),
        15,
      ),
      spendingRatioBins: buildHistogramBins(
        enrichedRows.map((r) => r.spendingRatio),
        14,
      ),
      spendingTierItems: [
        {
          name: "Low Spender",
          count: spendCounts["Low Spender"],
          color: "#5EBFA4",
        },
        {
          name: "High Spender",
          count: spendCounts["High Spender"],
          color: "#F0936A",
        },
        {
          name: "Moderate Spender",
          count: spendCounts["Moderate Spender"],
          color: "#8B9DD6",
        },
      ],
      incomeTierItems: [
        {
          name: "Low Income",
          count: incCounts["Low Income"],
          color: "#EFA79E",
        },
        {
          name: "Mid Income",
          count: incCounts["Mid Income"],
          color: "#9DB4D6",
        },
        {
          name: "High Income",
          count: incCounts["High Income"],
          color: "#A6D19A",
        },
      ],
    };
  }, [enrichedRows]);

  function handleTabSelect(tabId) {
    setActiveTab(tabId);
    requestAnimationFrame(() => {
      tabPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  if (loading && !summary) {
    return (
      <div className="ov-root mx-auto max-w-[1440px] space-y-4">
        <style>{GLOBAL_CSS}</style>
        <Panel className="p-8">
          <div className="mb-4 flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-indigo-600" />
            </span>
            <p style={{ color: T.muted }} className="text-sm font-medium">
              Loading live dataset and model summary from backend...
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="ov-skel h-28 rounded-2xl" />
            ))}
          </div>
          <div className="ov-skel mt-4 h-72 rounded-2xl" />
        </Panel>
      </div>
    );
  }

  const totalCustomers = summary?.total_customers ?? enrichedRows.length;
  const algorithms = summary?.algorithms ?? [];
  const activity = summary?.recent_activity ?? [];

  const kpis = [
    {
      label: "Trained Dataset Customers",
      value: totalCustomers,
      sub: "Mall_Customers.csv (200 rows)",
      icon: Database,
    },
    {
      label: "Available Algorithms",
      value: algorithms.length || 3,
      sub: "KMeans, DBSCAN, Agglomerative",
      icon: Cpu,
    },
    {
      label: "Identified Segments",
      value: summary?.identified_segments ?? 5,
      sub: summary?.bundle_loaded
        ? "Saved pipeline bundle ready"
        : "Dynamic pipeline fallback active",
      icon: PieChart,
    },
    {
      label: "Recent Recorded Runs",
      value: activity.length,
      sub: "history",
      icon: Activity,
      isHistory: true,
    },
  ];

  const activeCurvePoint =
    CURVE_POINTS.find((pt) => pt.k === hoveredK) || CURVE_POINTS[3];

  return (
    <div
      style={{ color: T.text }}
      data-theme="light"
      className="ov-root mx-auto max-w-[1440px] space-y-6"
    >
      <style>{GLOBAL_CSS}</style>

      <div
        style={{
          borderColor: T.border,
          backgroundColor: T.card,
          backgroundImage:
            "radial-gradient(ellipse at 0% 0%, rgba(99,102,241,.14), transparent 55%), radial-gradient(ellipse at 100% 0%, rgba(14,165,233,.12), transparent 50%), radial-gradient(ellipse at 60% 120%, rgba(244,114,182,.10), transparent 55%)",
        }}
        className="ov-panel relative overflow-hidden rounded-3xl border px-5 py-6 sm:px-8 sm:py-8"
      >
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1
              style={{ color: T.ink }}
              className="text-2xl font-extrabold tracking-tight sm:text-[32px] sm:leading-tight"
            >
              Segmentation Overview
            </h1>
            <p
              style={{ color: T.muted }}
              className="mt-2 text-sm leading-relaxed"
            >
              Trained on{" "}
              <strong style={{ color: T.ink }}>Mall_Customers.csv</strong> (200
              customer records) with K-Means clustering on this view.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("assessment")}
            style={{
              background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand} 55%, #6366F1)`,
              boxShadow: "0 12px 28px -12px rgba(79,70,229,.75)",
            }}
            className="group inline-flex w-fit cursor-pointer items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>New Assessment</span>
            <ArrowUpRight
              size={16}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const col = KPI_COLORS[idx % KPI_COLORS.length];
          return (
            <div
              key={kpi.label}
              style={{ backgroundColor: T.card, borderColor: T.border }}
              className="ov-panel ov-lift group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-3xl border p-5"
            >
              <span
                style={{
                  background: `radial-gradient(circle, ${col.glow}, transparent 70%)`,
                }}
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="relative flex items-center justify-between gap-2">
                <span style={{ color: T.muted }} className="text-xs font-bold">
                  {kpi.label}
                </span>
                <span
                  style={{ backgroundColor: col.soft, color: col.c }}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
                >
                  <Icon size={17} />
                </span>
              </div>
              <div
                style={{ color: T.ink }}
                className="relative my-2 text-[30px] font-extrabold leading-none tracking-tight tabular-nums"
              >
                {kpi.value}
              </div>
              <div
                style={{ color: T.muted }}
                className="relative text-xs font-medium"
              >
                {kpi.isHistory ? (
                  <button
                    type="button"
                    onClick={() => onNavigate("history")}
                    style={{ color: col.c }}
                    className="cursor-pointer font-bold hover:underline"
                  >
                    View full history →
                  </button>
                ) : (
                  <span className="block truncate">{kpi.sub}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        role="tablist"
        aria-label="Overview tabs"
        style={{ backgroundColor: T.card, borderColor: T.border }}
        className="ov-panel ov-scroll ov-main-tabs sticky top-2 z-20 flex items-center gap-1.5 overflow-x-auto rounded-2xl border p-1.5 backdrop-blur"
      >
        {MAIN_PILL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabSelect(tab.id)}
              style={
                isSelected
                  ? {
                      background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                      color: "#FFFFFF",
                      boxShadow: "0 8px 20px -10px rgba(79,70,229,.8)",
                    }
                  : { color: T.text }
              }
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div ref={tabPanelRef} key={activeTab} className="ov-fade scroll-mt-20">
        {activeTab === "segmentation" && (
          <InteractiveKMeansScatterSection rows={enrichedRows} />
        )}

        {activeTab === "four_graphs" && (
          <Panel className="space-y-5 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle
                icon={BarChart3}
                title="4 EDA Graphs (Divided into 4 Sub-Tabs)"
                sub="Click each sub-tab to view one graph at a time from Mall_Customers.csv."
                accent="#059669"
              />
              <div
                role="tablist"
                aria-label="4 EDA graph sub-tabs"
                style={{ backgroundColor: T.subtle, borderColor: T.border }}
                className="ov-scroll ov-sub-tabs flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border p-1"
              >
                {FOUR_GRAPH_SUBTABS.map((sub) => {
                  const selected = activeGraphSubtab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveGraphSubtab(sub.id)}
                      style={
                        selected
                          ? {
                              backgroundColor: T.card,
                              color: T.brand,
                              boxShadow: "0 4px 12px -6px rgba(16,26,58,.25)",
                            }
                          : { color: T.muted }
                      }
                      className="shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition hover:text-indigo-700"
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div key={activeGraphSubtab} className="ov-fade">
              {activeGraphSubtab === "income_age" && (
                <HistogramWithKde
                  title="Income per Age Distribution"
                  xLabel="Income_per_Age"
                  yLabel="Count"
                  bins={edaMetrics.incomePerAgeBins}
                  barFill="#93B4E6"
                  lineStroke="#3B6FD4"
                />
              )}
              {activeGraphSubtab === "spend_ratio" && (
                <HistogramWithKde
                  title="Spending-to-Income Ratio"
                  xLabel="Spending_Income_Ratio"
                  yLabel="Count"
                  bins={edaMetrics.spendingRatioBins}
                  barFill="#86CFAE"
                  lineStroke="#16935F"
                />
              )}
              {activeGraphSubtab === "spend_tier" && (
                <TierBarChart
                  title="Spending Tier Counts"
                  xLabel="Spending_Tier"
                  yLabel="count"
                  items={edaMetrics.spendingTierItems}
                />
              )}
              {activeGraphSubtab === "income_tier" && (
                <TierBarChart
                  title="Income Tier Breakdown"
                  xLabel="Income_Tier"
                  yLabel="count"
                  items={edaMetrics.incomeTierItems}
                />
              )}
            </div>
          </Panel>
        )}

        {activeTab === "income_spend" && (
          <IncomeVsSpendingScatter points={enrichedRows} />
        )}

        {activeTab === "curves" && (
          <Panel className="space-y-5 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SectionTitle
                icon={TrendingUp}
                title="Elbow Method (WCSS) & Silhouette Score Curves"
                sub="Computed across k = 2..10 on Mall_Customers.csv — hover any point to inspect."
                accent="#0EA5E9"
              />
              <div
                style={{
                  backgroundColor: "#ECFDF5",
                  borderColor: "#A7F3D0",
                  color: "#065F46",
                }}
                className="inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-bold tabular-nums"
              >
                <CheckCircle2 size={15} style={{ color: "#059669" }} />
                <span>
                  k = {activeCurvePoint.k} • WCSS: {activeCurvePoint.wcss} •
                  Silhouette: {activeCurvePoint.sil.toFixed(4)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <CurveChart
                title="Elbow Method (WCSS)"
                accessor={(p) => p.wcss}
                ticks={[100, 180, 260, 340, 400]}
                min={70}
                range={340}
                color="#4F46E5"
                shape="circle"
                tickFmt={(t) => t}
                valueFmt={(v) => v}
                hoveredK={hoveredK}
                setHoveredK={setHoveredK}
              />
              <CurveChart
                title="Silhouette Score Curve"
                accessor={(p) => p.sil}
                ticks={[0.33, 0.36, 0.39, 0.42]}
                min={0.32}
                range={0.12}
                color="#059669"
                shape="square"
                tickFmt={(t) => t.toFixed(2)}
                valueFmt={(v) => v.toFixed(4)}
                hoveredK={hoveredK}
                setHoveredK={setHoveredK}
              />
            </div>
          </Panel>
        )}

        {activeTab === "algorithms" && (
          <Panel className="p-4 sm:p-6">
            <div className="mb-5">
              <SectionTitle
                icon={GitBranch}
                title="Algorithms & Purpose"
                sub="Customer segmentation uncovers natural behavioral groups for targeted marketing and retention."
                accent="#9333EA"
              />
            </div>

            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3">
                {algorithms.map((alg, idx) => {
                  const col = KPI_COLORS[idx % KPI_COLORS.length];
                  return (
                    <div
                      key={alg.name}
                      style={{ backgroundColor: T.card, borderColor: T.border }}
                      className="ov-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          style={{ color: col.c }}
                          className="text-sm font-extrabold"
                        >
                          {alg.name}
                        </span>
                        <span
                          style={{ backgroundColor: col.soft, color: col.c }}
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                        >
                          {alg.type}
                        </span>
                      </div>
                      <p
                        style={{ color: T.text }}
                        className="text-xs leading-relaxed"
                      >
                        {alg.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div
                style={{ backgroundColor: "#FFF7F7", borderColor: "#FBD5D5" }}
                className="flex h-full flex-col justify-between gap-4 rounded-2xl border p-5 text-xs"
              >
                <p className="leading-relaxed text-red-600">
                  This page uses <strong>K-Means</strong> clustering only. To
                  run and explore the <strong>other cluster algorithms</strong>,
                  click <strong>Download CSV</strong> to download the dataset,
                  then go to the <strong>Batch Scoring</strong> page and
                  explore.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadMallCsv(enrichedRows)}
                    style={{
                      background: `linear-gradient(135deg, ${T.brandDeep}, ${T.brand})`,
                      boxShadow: "0 10px 22px -12px rgba(79,70,229,.8)",
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Download size={14} />
                    <span>Download CSV</span>
                  </button>
                  {typeof onNavigate === "function" && (
                    <button
                      type="button"
                      onClick={() => onNavigate("batch")}
                      className="group inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <span>Go to Batch Scoring</span>
                      <ArrowUpRight
                        size={13}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </Panel>
        )}
      </div>

      <Panel className="p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <SectionTitle
            icon={Activity}
            title="Recent Assessment & Batch Activity"
            sub="Latest single-customer assessments and batch CSV scoring runs."
            accent="#9333EA"
          />
          <button
            type="button"
            onClick={() => onNavigate("assessment")}
            style={{ color: T.brand, backgroundColor: T.brandSoft }}
            className="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition hover:bg-indigo-100"
          >
            New Assessment →
          </button>
        </div>

        {activity.length === 0 ? (
          <div
            style={{ borderColor: T.borderStrong, backgroundColor: T.subtle }}
            className="flex flex-col items-center gap-2 rounded-2xl border border-dashed py-10 text-center"
          >
            <span
              style={{ backgroundColor: T.brandSoft, color: T.brand }}
              className="grid h-11 w-11 place-items-center rounded-2xl"
            >
              <Clock size={18} />
            </span>
            <p style={{ color: T.muted }} className="text-sm">
              No runs recorded yet. Start with Assessment or Batch Scoring.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activity.map((item) => (
              <div
                key={item.id}
                style={{ borderColor: T.border, backgroundColor: T.subtle }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm transition hover:border-indigo-200 hover:bg-white hover:shadow-sm"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    style={{
                      backgroundColor: "#ECFDF5",
                      borderColor: "#A7F3D0",
                      color: "#065F46",
                    }}
                    className="inline-block shrink-0 rounded-lg border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide"
                  >
                    {item.type}
                  </span>
                  <span
                    style={{ color: T.text }}
                    className="truncate text-sm font-medium"
                  >
                    {item.summary}
                  </span>
                </div>
                <span
                  style={{ color: T.muted }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums"
                >
                  <Clock size={13} />
                  <span>{item.timestamp}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
