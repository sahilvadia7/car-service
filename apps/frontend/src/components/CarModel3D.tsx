import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// ============================================================================
// CONSTANTS, ENUMS & MODEL PRESETS
// ============================================================================

const DESIGN_PRESETS = [
  { name: 'Ivory Vintage', paint: 0xfbfbf7, finish: 'glossy', floor: 0x0a0a0c, theme: 0 },
  { name: 'Midnight Outlaw', paint: 0x0a0a0c, finish: 'matte', floor: 0x050507, theme: 0 },
  { name: 'Crimson Carbon', paint: 0x6b091c, finish: 'metallic', floor: 0x1a060c, theme: 1 },
  { name: 'Cyber Blue', paint: 0x1e3a8a, finish: 'chrome', floor: 0x040d1a, theme: 2 },
  { name: 'British Racing Custom', paint: 0x064319, finish: 'glossy', floor: 0x06140b, theme: 3 }
];

const COLORS = [
  { name: 'Chassis Ivory', hex: '#fbfbf7', threeHex: 0xfbfbf7 },
  { name: 'Midnight Black', hex: '#09090b', threeHex: 0x09090b },
  { name: 'Crimson Red', hex: '#7f1d1d', threeHex: 0x7f1d1d },
  { name: 'Royal Blue', hex: '#1e3a8a', threeHex: 0x1e3a8a },
  { name: 'Emerald Green', hex: '#064e3b', threeHex: 0x064e3b },
  { name: 'Liquid Platinum', hex: '#94a3b8', threeHex: 0x94a3b8 },
  { name: 'Sunset Bronze', hex: '#7c2d12', threeHex: 0x7c2d12 },
  { name: 'Carbon Weave', hex: '#1e293b', threeHex: 0x1c1e22 }
];

const FINISHES = [
  { id: 'glossy', name: 'Ultra Gloss Clearcoat', metalness: 0.1, roughness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.03 },
  { id: 'metallic', name: 'Flake Metallic Paint', metalness: 0.85, roughness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.08 },
  { id: 'matte', name: 'Stealth Matte Finish', metalness: 0.2, roughness: 0.8, clearcoat: 0.0, clearcoatRoughness: 0.0 },
  { id: 'chrome', name: 'Specular High Chrome', metalness: 1.0, roughness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.01 }
];

const THEMES = [
  {
    name: 'Midnight Studio',
    bg: 0x070709,
    floor: 0x08080a,
    fog: 0x070709,
    ambient: 0xffffff,
    rim: 0x3b82f6,
    key: 0xffedd5,
    keyIntensity: 2.5,
    rimIntensity: 1.8,
    spotIntensity: 14.0,
    desc: 'Deep studio stage with cold blue outline accent lights.'
  },
  {
    name: 'Sunset Garage',
    bg: 0x120a08,
    floor: 0x0e0807,
    fog: 0x1c100d,
    ambient: 0xffedd5,
    rim: 0xea580c,
    key: 0xffedd5,
    keyIntensity: 2.2,
    rimIntensity: 2.5,
    spotIntensity: 10.0,
    desc: 'Golden hour warehouse aesthetic with warm rim lighting.'
  },
  {
    name: 'Neon Grid',
    bg: 0x030107,
    floor: 0x04020a,
    fog: 0x080414,
    ambient: 0xc084fc,
    rim: 0xdb2777,
    key: 0x06b6d4,
    keyIntensity: 3.0,
    rimIntensity: 3.0,
    spotIntensity: 16.0,
    desc: 'Cyberpunk inspired neon studio with strong magenta highlights.'
  },
  {
    name: 'Nordic Showroom',
    bg: 0xf1f5f9,
    floor: 0xe2e8f0,
    fog: 0xf1f5f9,
    ambient: 0xffffff,
    rim: 0x93c5fd,
    key: 0xffffff,
    keyIntensity: 1.8,
    rimIntensity: 1.2,
    spotIntensity: 8.0,
    desc: 'Overcast white showroom setup for clinical design views.'
  }
];

const FLOOR_SWATCHES = [
  { name: 'Default Floor', hex: null as number | null },
  { name: 'Polished Charcoal', hex: 0x08080a },
  { name: 'Mirror White', hex: 0xf8fafc },
  { name: 'Infrared Glow', hex: 0x1a060a },
  { name: 'Hydro Dark Blue', hex: 0x050e1e }
];

interface CinematicAngle {
  id: string;
  name: string;
  dir: THREE.Vector3;
  dist: number;
  look: THREE.Vector3;
  hold: number;
}

const CINEMATIC_PRESETS: CinematicAngle[] = [
  { id: 'f3q', name: 'Front Three-Quarters', dir: new THREE.Vector3(3.8, 1.4, 4.5).normalize(), dist: 4.3, look: new THREE.Vector3(0, -0.1, 0), hold: 4.0 },
  { id: 'low_side', name: 'Aggressive Low Profile', dir: new THREE.Vector3(-5.5, 0.3, 3.5).normalize(), dist: 4.6, look: new THREE.Vector3(0, -0.15, -0.1), hold: 3.5 },
  { id: 'rear_tail', name: 'Rear Exhaust Frame', dir: new THREE.Vector3(-3.5, 1.2, -4.8).normalize(), dist: 4.5, look: new THREE.Vector3(0, -0.05, -0.2), hold: 4.0 },
  { id: 'overhead', name: 'Dramatic Skyview', dir: new THREE.Vector3(0.05, 6.0, 0.5).normalize(), dist: 5.4, look: new THREE.Vector3(0, -0.2, 0), hold: 3.0 },
  { id: 'head_macro', name: 'Grille & Headlights Focus', dir: new THREE.Vector3(1.2, 0.6, 4.8).normalize(), dist: 3.2, look: new THREE.Vector3(0, -0.05, 1.8), hold: 3.5 },
  { id: 'cockpit_macro', name: 'Windshield Cabin Close-Up', dir: new THREE.Vector3(2.5, 1.8, 1.5).normalize(), dist: 3.2, look: new THREE.Vector3(0, 0.2, 0), hold: 3.0 }
];

const VEHICLE_SPECIFICATIONS = [
  { label: 'Manufacturer & Era', value: 'Lincoln Motor Company (1977-1979)' },
  { label: 'Platform & Style', value: 'Continental Mark V Coupe' },
  { label: 'Chassis Type', value: 'Body-on-Frame' },
  { label: 'Engine Variant', value: '6.6 L (400 cu in) / 7.5 L (460 cu in) Big Block V8' },
  { label: 'Original Output', value: '166 hp - 208 hp @ 4,000 RPM' },
  { label: 'Torque Spec', value: '319 lb·ft - 356 lb·ft @ 1,800 RPM' },
  { label: 'Total Length', value: '230 inches (5,842 mm)' },
  { label: 'Curb Weight', value: '4,850 lbs (2,200 kg)' },
  { label: 'Transmission', value: '3-speed SelectShift Automatic' }
];

interface SmokeParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  size: number;
  maxSize: number;
  alpha: number;
  mesh: THREE.Mesh;
  age: number;
  life: number;
}

// ============================================================================
// COMPONENT IMPLEMENTATION
// ============================================================================

export default function CarModel3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Interface State Declarations
  const [activeMenuTab, setActiveMenuTab] = useState<'paint' | 'lighting' | 'kinematics' | 'engine' | 'specs'>('paint');
  const [autoRotate, setAutoRotate] = useState(true);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [driveMode, setDriveMode] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoadingModel, setIsLoadingModel] = useState(true);
  const [carColor, setCarColor] = useState(0xfbfbf7);
  const [paintFinish, setPaintFinish] = useState('glossy');
  const [accessoriesOption, setAccessoriesOption] = useState<'chrome' | 'black_matte' | 'platinum' | 'gold'>('chrome');
  const [zoomLevel, setZoomLevel] = useState(4.3);
  const [themeIndex, setThemeIndex] = useState(0);
  const [floorOverride, setFloorOverride] = useState<number | null>(null);
  const [cinematicMode, setCinematicMode] = useState(false);
  const [activePresetIndex, setActivePresetIndex] = useState<number | null>(null);

  // Studio Lights Left & Right Configurable States
  const [leftLightDistance, setLeftLightDistance] = useState(6.0);
  const [leftLightHeight, setLeftLightHeight] = useState(3.5);
  const [leftLightZ, setLeftLightZ] = useState(2.0);
  const [leftLightIntensity, setLeftLightIntensity] = useState(14.0);
  const [leftLightColor, setLeftLightColor] = useState(0x3b82f6);

  const [rightLightDistance, setRightLightDistance] = useState(6.0);
  const [rightLightHeight, setRightLightHeight] = useState(3.5);
  const [rightLightZ, setRightLightZ] = useState(2.0);
  const [rightLightIntensity, setRightLightIntensity] = useState(14.0);
  const [rightLightColor, setRightLightColor] = useState(0xffedd5);

  // Matte Black Commercial Ad Studio State
  const [commercialAdMode, setCommercialAdMode] = useState(false);
  const [underglowColor, setUnderglowColor] = useState(0x00e5ff);

  // Performance Tuning & Steering State
  const [steeringAngle, setSteeringAngle] = useState(0); // in degrees: -30 to +30
  const [suspensionHeight, setSuspensionHeight] = useState(0); // -0.08 to +0.08
  const [exhaustBurnoutMode, setExhaustBurnoutMode] = useState(false);
  const [simulatedRPM, setSimulatedRPM] = useState(850);
  const [acceleratorActive, setAcceleratorActive] = useState(false);
  const [activeSpecsOverlay, setActiveSpecsOverlay] = useState(false);

  // Navigation Panel States (Popup Drawer controls)
  const [uiVisible, setUiVisible] = useState(true);
  const [uiCollapsed, setUiCollapsed] = useState(true);
  const [alertNotification, setAlertNotification] = useState<string | null>(null);

  // ---- Thread-Safe React-Three State Mapping Refs --------------------------
  const autoRotateRef = useRef(autoRotate);
  const doorsOpenRef = useRef(doorsOpen);
  const driveModeRef = useRef(driveMode);
  const zoomLevelRef = useRef(zoomLevel);
  const themeRef = useRef(THEMES[0]);
  const floorOverrideRef = useRef<number | null>(null);
  const cinematicRef = useRef(false);
  const cinematicStateRef = useRef({ index: 0, t: 0, scaleFactor: 1.0 });
  const isDraggingRef = useRef(false);
  const steeringAngleRef = useRef(steeringAngle);
  const suspensionHeightRef = useRef(suspensionHeight);
  const exhaustBurnoutModeRef = useRef(exhaustBurnoutMode);
  const acceleratorActiveRef = useRef(acceleratorActive);
  const uiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { autoRotateRef.current = autoRotate; }, [autoRotate]);
  useEffect(() => { doorsOpenRef.current = doorsOpen; }, [doorsOpen]);
  useEffect(() => { driveModeRef.current = driveMode; }, [driveMode]);
  useEffect(() => { zoomLevelRef.current = zoomLevel; }, [zoomLevel]);
  useEffect(() => { floorOverrideRef.current = floorOverride; }, [floorOverride]);
  useEffect(() => { steeringAngleRef.current = steeringAngle; }, [steeringAngle]);
  useEffect(() => { suspensionHeightRef.current = suspensionHeight; }, [suspensionHeight]);
  useEffect(() => { exhaustBurnoutModeRef.current = exhaustBurnoutMode; }, [exhaustBurnoutMode]);
  useEffect(() => { acceleratorActiveRef.current = acceleratorActive; }, [acceleratorActive]);
  useEffect(() => {
    cinematicRef.current = cinematicMode;
    if (cinematicMode) {
      cinematicStateRef.current = { index: 0, t: 0, scaleFactor: 1.0 };
      setActivePresetIndex(0);
      setAutoRotate(false);
    } else {
      setActivePresetIndex(null);
    }
  }, [cinematicMode]);

  // Showroom Scene Structural Object References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const floorMeshRef = useRef<THREE.Mesh | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const spotLightRef = useRef<THREE.SpotLight | null>(null);
  const leftStudioLightRef = useRef<THREE.SpotLight | null>(null);
  const leftStudioRigRef = useRef<THREE.Mesh | null>(null);
  const rightStudioLightRef = useRef<THREE.SpotLight | null>(null);
  const rightStudioRigRef = useRef<THREE.Mesh | null>(null);
  const softboxCeilingRef = useRef<THREE.Mesh | null>(null);
  const stripLightsGroupRef = useRef<THREE.Group | null>(null);
  const lightWrapPanelsGroupRef = useRef<THREE.Group | null>(null);
  const underglowLightRef = useRef<THREE.PointLight | null>(null);
  const stageRingRef = useRef<THREE.Mesh | null>(null);
  const cycWallRef = useRef<THREE.Mesh | null>(null);

  // Model Mesh Structural Groups
  const carGroupRef = useRef<THREE.Group | null>(null);
  const carInteriorGroupRef = useRef<THREE.Group | null>(null);
  const leftDoorPivotRef = useRef<THREE.Group | null>(null);
  const rightDoorPivotRef = useRef<THREE.Group | null>(null);
  const wheelFrontLeftRef = useRef<THREE.Object3D | null>(null);
  const wheelFrontRightRef = useRef<THREE.Object3D | null>(null);
  const wheelRearLeftRef = useRef<THREE.Object3D | null>(null);
  const wheelRearRightRef = useRef<THREE.Object3D | null>(null);
  const exhaustPipeLeftRef = useRef<THREE.Object3D | null>(null);
  const exhaustPipeRightRef = useRef<THREE.Object3D | null>(null);

  const wheelsListRef = useRef<THREE.Object3D[]>([]);
  const headlightsListRef = useRef<THREE.SpotLight[]>([]);
  const headlightsVolumetricListRef = useRef<THREE.Mesh[]>([]);
  const taillightsListRef = useRef<THREE.PointLight[]>([]);
  const bodyPaintMeshesRef = useRef<THREE.Mesh[]>([]);
  const glassLightMeshesRef = useRef<THREE.Mesh[]>([]);
  const accessoriesMeshesRef = useRef<THREE.Mesh[]>([]);

  // Sound Engine Node References
  const audioCtxRef = useRef<AudioContext | null>(null);
  const starterBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const engineOscSubRef = useRef<OscillatorNode | null>(null);
  const engineOscSawRef = useRef<OscillatorNode | null>(null);
  const engineOscSineRef = useRef<OscillatorNode | null>(null);
  const engineLfoRef = useRef<OscillatorNode | null>(null);
  const engineLfoGainRef = useRef<GainNode | null>(null);
  const engineExhaustFilterRef = useRef<BiquadFilterNode | null>(null);
  const engineDistortionRef = useRef<WaveShaperNode | null>(null);
  const engineMasterGainRef = useRef<GainNode | null>(null);

  // Dynamic Particles Stack
  const particleGroupRef = useRef<THREE.Group | null>(null);
  const smokeParticlesStackRef = useRef<SmokeParticle[]>([]);

  // ---- Interactive Hover Trigger Controls ---------------------------------
  const keepUiOverlayVisible = () => {
    setUiVisible(true);
    if (uiTimerRef.current) clearTimeout(uiTimerRef.current);
    uiTimerRef.current = setTimeout(() => {
      if (cinematicRef.current && !acceleratorActiveRef.current) {
        setUiVisible(false);
      }
    }, 4500);
  };

  useEffect(() => {
    window.addEventListener('mousemove', keepUiOverlayVisible);
    window.addEventListener('mousedown', keepUiOverlayVisible);
    window.addEventListener('touchmove', keepUiOverlayVisible);
    return () => {
      window.removeEventListener('mousemove', keepUiOverlayVisible);
      window.removeEventListener('mousedown', keepUiOverlayVisible);
      window.removeEventListener('touchmove', keepUiOverlayVisible);
      if (uiTimerRef.current) clearTimeout(uiTimerRef.current);
    };
  }, [cinematicMode]);

  const triggerUINotification = (message: string) => {
    setAlertNotification(message);
    setTimeout(() => {
      setAlertNotification(null);
    }, 3000);
  };

  // ---- Engine WaveShaper Distortion Generator -----------------------------
  const generateExhaustDistortionCurve = (gain: number = 30) => {
    const totalSamples = 44100;
    const curveArray = new Float32Array(totalSamples);
    const degreeConversion = Math.PI / 180;
    for (let i = 0; i < totalSamples; ++i) {
      const x = (i * 2) / totalSamples - 1;
      curveArray[i] = ((3 + gain) * x * 20 * degreeConversion) / (Math.PI + gain * Math.abs(x));
    }
    return curveArray;
  };

  // ---- Procedural V8 Synthesis Synthesizer Engine -------------------------
  const playStarterMotorCrankSound = (ctx: AudioContext, startTime: number) => {
    const totalDuration = 0.65;
    const sampleRate = ctx.sampleRate;
    const totalBufferSize = sampleRate * totalDuration;
    const buffer = ctx.createBuffer(1, totalBufferSize, sampleRate);
    const dataChannel = buffer.getChannelData(0);

    for (let i = 0; i < totalBufferSize; i++) {
      // 5 cyclical V8 crank compression chugs
      const positionalFraction = (i / totalBufferSize) * 5.0;
      const pulseWidthGate = (positionalFraction % 1.0) < 0.35 ? 1.0 : 0.0;
      dataChannel[i] = (Math.random() * 2.0 - 1.0) * 0.4 * pulseWidthGate * (1.0 - i / totalBufferSize);
    }

    const sourceNode = ctx.createBufferSource();
    sourceNode.buffer = buffer;

    const filteringNode = ctx.createBiquadFilter();
    filteringNode.type = 'bandpass';
    filteringNode.frequency.setValueAtTime(160, startTime);
    filteringNode.Q.setValueAtTime(1.8, startTime);

    const gainController = ctx.createGain();
    gainController.gain.setValueAtTime(0.45, startTime);
    gainController.gain.exponentialRampToValueAtTime(0.001, startTime + totalDuration - 0.02);

    sourceNode.connect(filteringNode);
    filteringNode.connect(gainController);
    gainController.connect(ctx.destination);

    sourceNode.start(startTime);
    starterBufferSourceRef.current = sourceNode;
  };

  const setupProceduralV8EngineSynth = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Sub frequency exhaust compression rumble
      const oscSub = ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(42, ctx.currentTime);
      engineOscSubRef.current = oscSub;

      // Primary cylinder fire stroke oscillator
      const oscSaw = ctx.createOscillator();
      oscSaw.type = 'sawtooth';
      oscSaw.frequency.setValueAtTime(21, ctx.currentTime);
      engineOscSawRef.current = oscSaw;

      // Exhaust pipe resonance wave
      const oscSine = ctx.createOscillator();
      oscSine.type = 'triangle';
      oscSine.frequency.setValueAtTime(10.5, ctx.currentTime);
      engineOscSineRef.current = oscSine;

      // Low frequency modulation (LFO) creating asymmetric V8 firing loops
      const lfoNode = ctx.createOscillator();
      lfoNode.type = 'triangle';
      lfoNode.frequency.setValueAtTime(7.5, ctx.currentTime); // 7.5Hz engine cycle cycles
      engineLfoRef.current = lfoNode;

      const lfoGainNode = ctx.createGain();
      lfoGainNode.gain.setValueAtTime(5.5, ctx.currentTime); // Dynamic pitch flutter depth
      engineLfoGainRef.current = lfoGainNode;

      // Wire LFO pitch deviations directly to oscillators
      lfoNode.connect(lfoGainNode);
      lfoGainNode.connect(oscSub.frequency);
      lfoGainNode.connect(oscSaw.frequency);
      lfoGainNode.connect(oscSine.frequency);

      // Analog tube distortion waveshaper for raw pipe dirt
      const waveshaperNode = ctx.createWaveShaper();
      waveshaperNode.curve = generateExhaustDistortionCurve(35);
      waveshaperNode.oversample = '4x';
      engineDistortionRef.current = waveshaperNode;

      // Primary Exhaust muffler resonance filter
      const primaryResonatorFilter = ctx.createBiquadFilter();
      primaryResonatorFilter.type = 'lowpass';
      primaryResonatorFilter.frequency.setValueAtTime(110, ctx.currentTime);
      primaryResonatorFilter.Q.setValueAtTime(3.5, ctx.currentTime);
      engineExhaustFilterRef.current = primaryResonatorFilter;

      const mainOutputGainNode = ctx.createGain();
      mainOutputGainNode.gain.setValueAtTime(0.0, ctx.currentTime);
      engineMasterGainRef.current = mainOutputGainNode;

      // Graph construction
      oscSub.connect(waveshaperNode);
      oscSaw.connect(waveshaperNode);
      oscSine.connect(waveshaperNode);

      waveshaperNode.connect(primaryResonatorFilter);
      primaryResonatorFilter.connect(mainOutputGainNode);
      mainOutputGainNode.connect(ctx.destination);

      lfoNode.start();
      oscSub.start();
      oscSaw.start();
      oscSine.start();

      triggerUINotification('Procedural V8 Synthesizer Engine Booted Successfully.');
    } catch (e) {
      console.warn('Synthetic WebAudio engine denied access or unsupported by user agent.', e);
    }
  };

  // ---- Engine Synth Revving Loop Parameters ---------------------------------
  useEffect(() => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const masterGain = engineMasterGainRef.current;
    const oscSub = engineOscSubRef.current;
    const oscSaw = engineOscSawRef.current;
    const oscSine = engineOscSineRef.current;
    const lfoNode = engineLfoRef.current;
    const resonanceFilter = engineExhaustFilterRef.current;

    if (!masterGain || !oscSub || !oscSaw || !oscSine || !lfoNode || !resonanceFilter) return;

    const timeIndex = ctx.currentTime;

    if (driveMode) {
      playStarterMotorCrankSound(ctx, timeIndex);

      // Staged ignition fire sequence
      masterGain.gain.setValueAtTime(0.0, timeIndex);
      masterGain.gain.linearRampToValueAtTime(0.01, timeIndex + 0.35);
      masterGain.gain.exponentialRampToValueAtTime(0.36, timeIndex + 0.58);

      // Set base high-torque idle frequencies
      oscSub.frequency.setValueAtTime(42, timeIndex);
      oscSaw.frequency.setValueAtTime(21, timeIndex);
      oscSine.frequency.setValueAtTime(10.5, timeIndex);
      lfoNode.frequency.setValueAtTime(7.5, timeIndex);
      resonanceFilter.frequency.setValueAtTime(110, timeIndex);

      // Perform a massive V8 rev up flare-out sequence
      masterGain.gain.exponentialRampToValueAtTime(0.68, timeIndex + 0.78);
      oscSub.frequency.exponentialRampToValueAtTime(155, timeIndex + 1.25);
      oscSaw.frequency.exponentialRampToValueAtTime(78, timeIndex + 1.25);
      oscSine.frequency.exponentialRampToValueAtTime(39, timeIndex + 1.25);
      lfoNode.frequency.linearRampToValueAtTime(22.0, timeIndex + 1.25);
      resonanceFilter.frequency.exponentialRampToValueAtTime(620, timeIndex + 1.15);

      // Stabilize back to standard low-speed running idle
      masterGain.gain.exponentialRampToValueAtTime(0.35, timeIndex + 2.2);
      oscSub.frequency.exponentialRampToValueAtTime(48, timeIndex + 2.4);
      oscSaw.frequency.exponentialRampToValueAtTime(24, timeIndex + 2.4);
      oscSine.frequency.exponentialRampToValueAtTime(12, timeIndex + 2.4);
      lfoNode.frequency.linearRampToValueAtTime(8.2, timeIndex + 2.4);
      resonanceFilter.frequency.exponentialRampToValueAtTime(130, timeIndex + 2.2);
    } else {
      // Wind down engine pitch and volume naturally
      masterGain.gain.linearRampToValueAtTime(0.0, timeIndex + 0.45);
      oscSub.frequency.exponentialRampToValueAtTime(12, timeIndex + 0.45);
      oscSaw.frequency.exponentialRampToValueAtTime(6, timeIndex + 0.45);
      oscSine.frequency.exponentialRampToValueAtTime(3, timeIndex + 0.45);
      lfoNode.frequency.linearRampToValueAtTime(1.5, timeIndex + 0.45);
    }
  }, [driveMode]);

  // Dynamic Accelerator pedal listener
  useEffect(() => {
    if (!audioCtxRef.current || !driveMode) return;
    const ctx = audioCtxRef.current;
    const masterGain = engineMasterGainRef.current;
    const oscSub = engineOscSubRef.current;
    const oscSaw = engineOscSawRef.current;
    const oscSine = engineOscSineRef.current;
    const lfoNode = engineLfoRef.current;
    const filter = engineExhaustFilterRef.current;

    if (!masterGain || !oscSub || !oscSaw || !oscSine || !lfoNode || !filter) return;

    const t = ctx.currentTime;

    if (acceleratorActive) {
      // Accelerate: pitch climbs rapidly and volume reaches roaring spec levels
      masterGain.gain.exponentialRampToValueAtTime(0.72, t + 0.65);
      oscSub.frequency.exponentialRampToValueAtTime(180, t + 0.85);
      oscSaw.frequency.exponentialRampToValueAtTime(90, t + 0.85);
      oscSine.frequency.exponentialRampToValueAtTime(45, t + 0.85);
      lfoNode.frequency.linearRampToValueAtTime(28.0, t + 0.85);
      filter.frequency.exponentialRampToValueAtTime(780, t + 0.75);
    } else {
      // Return to base idle
      masterGain.gain.exponentialRampToValueAtTime(0.35, t + 0.95);
      oscSub.frequency.exponentialRampToValueAtTime(48, t + 1.1);
      oscSaw.frequency.exponentialRampToValueAtTime(24, t + 1.1);
      oscSine.frequency.exponentialRampToValueAtTime(12, t + 1.1);
      lfoNode.frequency.linearRampToValueAtTime(8.2, t + 1.1);
      filter.frequency.exponentialRampToValueAtTime(130, t + 0.9);
    }
  }, [acceleratorActive, driveMode]);

  // ---- Paint color & material settings mapping ---------------------------
  useEffect(() => {
    const activeFinishParams = FINISHES.find((f) => f.id === paintFinish) || FINISHES[0];
    bodyPaintMeshesRef.current.forEach((mesh) => {
      if (mesh.material) {
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        mat.color.setHex(carColor);
        mat.metalness = activeFinishParams.metalness;
        mat.roughness = activeFinishParams.roughness;
        mat.clearcoat = activeFinishParams.clearcoat;
        mat.clearcoatRoughness = activeFinishParams.clearcoatRoughness;
        mat.needsUpdate = true;
      }
    });
  }, [carColor, paintFinish]);

  // ---- Accessories & Trim Chrome vs Black Matte mapping -------------------
  useEffect(() => {
    let colorHex = 0xffffff;
    let metal = 1.0;
    let rough = 0.02;

    if (accessoriesOption === 'black_matte') {
      colorHex = 0x111113; // Stealth Matte Black
      metal = 0.15;
      rough = 0.82;
    } else if (accessoriesOption === 'chrome') {
      colorHex = 0xffffff; // High Spec Chrome Polish
      metal = 1.0;
      rough = 0.02;
    } else if (accessoriesOption === 'platinum') {
      colorHex = 0x94a3b8; // Satin Platinum Finish
      metal = 0.85;
      rough = 0.25;
    } else if (accessoriesOption === 'gold') {
      colorHex = 0xd97706; // Gold / Bronze Trim
      metal = 0.95;
      rough = 0.15;
    }

    accessoriesMeshesRef.current.forEach((mesh) => {
      if (mesh.material) {
        if (!(mesh.material instanceof THREE.MeshPhysicalMaterial) && !(mesh.material instanceof THREE.MeshStandardMaterial)) {
          mesh.material = new THREE.MeshPhysicalMaterial({ color: colorHex, metalness: metal, roughness: rough });
        } else {
          const mat = mesh.material as any;
          if (mat.color) mat.color.setHex(colorHex);
          mat.metalness = metal;
          mat.roughness = rough;
          mat.needsUpdate = true;
        }
      }
    });
  }, [accessoriesOption]);

  // ---- Studio Lights Left & Right Live Updates -----------------------------
  useEffect(() => {
    if (leftStudioLightRef.current && leftStudioRigRef.current) {
      leftStudioLightRef.current.position.set(-leftLightDistance, leftLightHeight, leftLightZ);
      leftStudioLightRef.current.intensity = leftLightIntensity;
      leftStudioLightRef.current.color.setHex(leftLightColor);
      leftStudioRigRef.current.position.set(-leftLightDistance, leftLightHeight, leftLightZ);
      leftStudioRigRef.current.lookAt(0, -0.2, 0);
      (leftStudioRigRef.current.material as THREE.MeshBasicMaterial).color.setHex(leftLightColor);
    }
  }, [leftLightDistance, leftLightHeight, leftLightZ, leftLightIntensity, leftLightColor]);

  useEffect(() => {
    if (rightStudioLightRef.current && rightStudioRigRef.current) {
      rightStudioLightRef.current.position.set(rightLightDistance, rightLightHeight, rightLightZ);
      rightStudioLightRef.current.intensity = rightLightIntensity;
      rightStudioLightRef.current.color.setHex(rightLightColor);
      rightStudioRigRef.current.position.set(rightLightDistance, rightLightHeight, rightLightZ);
      rightStudioRigRef.current.lookAt(0, -0.2, 0);
      (rightStudioRigRef.current.material as THREE.MeshBasicMaterial).color.setHex(rightLightColor);
    }
  }, [rightLightDistance, rightLightHeight, rightLightZ, rightLightIntensity, rightLightColor]);

  // ---- Commercial Ad Studio Assets Live Updates ----------------------------
  useEffect(() => {
    if (stripLightsGroupRef.current) stripLightsGroupRef.current.visible = commercialAdMode;
    if (lightWrapPanelsGroupRef.current) lightWrapPanelsGroupRef.current.visible = commercialAdMode;
    if (underglowLightRef.current) {
      underglowLightRef.current.intensity = commercialAdMode ? 18.0 : 0.0;
      underglowLightRef.current.color.setHex(underglowColor);
    }
  }, [commercialAdMode, underglowColor]);

  // Apply visual preset shortcuts
  const selectDesignPreset = (preset: typeof DESIGN_PRESETS[0]) => {
    setCarColor(preset.paint);
    setPaintFinish(preset.finish);
    setFloorOverride(preset.floor);
    setThemeIndex(preset.theme);
    triggerUINotification(`Applied preset design: "${preset.name}".`);
  };

  // One-Click Pro Studio Auto Mode (`proper lightining form left and right with proper color and more lightning and background dark`)
  const activateAutoStudioMode = () => {
    // 1. Dark Pitch Black Studio Backdrop & Deep Polished Charcoal Mirror Floor
    setThemeIndex(0); // Midnight Studio
    setFloorOverride(0x060608);

    // 2. Left Studio Rig: Electric Cyan Cold Specular Highlight (`#00e5ff`)
    setLeftLightColor(0x00e5ff);
    setLeftLightDistance(5.5);
    setLeftLightHeight(3.8);
    setLeftLightZ(1.5);
    setLeftLightIntensity(25.0);

    // 3. Right Studio Rig: Warm Luxury Gold Key Highlight (`#ffb703`)
    setRightLightColor(0xffb703);
    setRightLightDistance(5.5);
    setRightLightHeight(3.8);
    setRightLightZ(1.5);
    setRightLightIntensity(25.0);

    // 4. Boost primary overhead & ambient
    if (spotLightRef.current) {
      spotLightRef.current.intensity = 24.0;
      spotLightRef.current.color.setHex(0xfffdf0);
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.85;
    }
    if (softboxCeilingRef.current) {
      (softboxCeilingRef.current.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
      (softboxCeilingRef.current.material as THREE.MeshBasicMaterial).opacity = 0.35;
    }
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(0x020203);
      if (sceneRef.current.fog) {
        sceneRef.current.fog.color.setHex(0x020203);
      }
    }
    if (floorMeshRef.current) {
      (floorMeshRef.current.material as THREE.MeshPhysicalMaterial).color.setHex(0x060608);
    }

    triggerUINotification('✨ Activated Pro Studio Auto-Mode: Dark High-Contrast Backdrop + Dual Electric-Cyan & Gold Highlights!');
  };

  // One-Click Matte Black Commercial Studio Rotation Ad Setup
  const activateCommercialAdMode = () => {
    // 1. Set car to Stealth Matte Black texture with Black Matte accessories
    setCarColor(0x111113);
    setPaintFinish('matte');
    setAccessoriesOption('black_matte');

    // 2. High-Contrast Dark Cyc Studio & Reflective Black Acrylic Mirror Floor (`floating look`)
    setThemeIndex(0); // Midnight Studio
    setFloorOverride(0x030305);
    setCommercialAdMode(true);
    setAutoRotate(true); // Motorized turntable rotation

    // 3. Left & Right elevated 45-degree Key Lights (`gradient & edge lighting`)
    setLeftLightColor(0xffffff);
    setLeftLightDistance(5.8);
    setLeftLightHeight(4.2);
    setLeftLightZ(3.2);
    setLeftLightIntensity(26.0);

    setRightLightColor(0xffedd5);
    setRightLightDistance(5.8);
    setRightLightHeight(4.2);
    setRightLightZ(3.2);
    setRightLightIntensity(26.0);

    // 4. Overhead Top Light & Underglow accent
    if (spotLightRef.current) {
      spotLightRef.current.intensity = 24.0;
      spotLightRef.current.color.setHex(0xfffef9);
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.9;
    }
    if (underglowLightRef.current) {
      underglowLightRef.current.intensity = 18.0;
      underglowLightRef.current.color.setHex(underglowColor);
    }
    if (stripLightsGroupRef.current) {
      stripLightsGroupRef.current.visible = true;
    }
    if (lightWrapPanelsGroupRef.current) {
      lightWrapPanelsGroupRef.current.visible = true;
    }

    // Direct scene updates for zero latency
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(0x020203);
      if (sceneRef.current.fog) sceneRef.current.fog.color.setHex(0x020203);
    }
    if (floorMeshRef.current) {
      (floorMeshRef.current.material as THREE.MeshPhysicalMaterial).color.setHex(0x030305);
      (floorMeshRef.current.material as THREE.MeshPhysicalMaterial).roughness = 0.08; // Mirror acrylic reflection
    }

    triggerUINotification('🎬 Activated Matte Black Commercial Ad Mode: 360° Light Wrap + Astera Tubes + Mirror Floor!');
  };

  const triggerCommercialShotStep = (step: number) => {
    if (step === 1) {
      // Step 1: Silhouette Trace (Dark screen, single rim light traces profile)
      activateCommercialAdMode();
      setAutoRotate(false);
      setLeftLightIntensity(0);
      setRightLightIntensity(0);
      if (spotLightRef.current) spotLightRef.current.intensity = 0;
      if (underglowLightRef.current) underglowLightRef.current.intensity = 0;
      if (rimLightRef.current) {
        rimLightRef.current.intensity = 6.0;
        rimLightRef.current.position.set(0, 2.5, -6);
      }
      if (cameraRef.current) {
        cameraRef.current.position.set(-5.5, 0.2, 1.0);
        cameraRef.current.lookAt(0, 0, 0);
      }
      triggerUINotification('🎬 Shot Sequence 1/5: Dark Screen Silhouette Trace via Single Rim Light');
    } else if (step === 2) {
      // Step 2: Turntable Slow Reveal (Lights build up gradually, turntable starts)
      activateCommercialAdMode();
      setAutoRotate(true);
      setLeftLightIntensity(18.0);
      setRightLightIntensity(18.0);
      triggerUINotification('🎬 Shot Sequence 2/5: Lights Build Up & Turntable Begins Slow Reveal Spin');
    } else if (step === 3) {
      // Step 3: Macro Detail Inserts (Grille, Wheel, Badge macro focus)
      activateCommercialAdMode();
      setAutoRotate(false);
      if (cameraRef.current) {
        cameraRef.current.position.set(-1.8, -0.15, 2.45); // Macro close-up on front grille/headlamp
        cameraRef.current.lookAt(-0.65, -0.15, 2.15);
      }
      triggerUINotification('🎬 Shot Sequence 3/5: Macro Detail Insert - Quad Headlamps & Front Grille Texture');
    } else if (step === 4) {
      // Step 4: Final Hero Shot (Stopped at 3/4 front angle, full lighting wrap)
      activateCommercialAdMode();
      setAutoRotate(false);
      if (carGroupRef.current) carGroupRef.current.rotation.y = Math.PI / 6; // Classic 3/4 angle
      if (cameraRef.current) {
        cameraRef.current.position.set(-5.2, 0.6, 4.8);
        cameraRef.current.lookAt(0, -0.2, 0);
      }
      triggerUINotification('🎬 Shot Sequence 4/5: Final Hero Power Stance at 3/4 Front Angle with Full Light Wrap!');
    }
  };

  // ---- Main canvas engine lifecycle ----------------------------------------
  useEffect(() => {
    if (!containerRef.current) return;

    const wWidth = containerRef.current.clientWidth || window.innerWidth;
    const wHeight = containerRef.current.clientHeight || window.innerHeight;
    const initialTheme = THEMES[themeIndex];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialTheme.bg);
    scene.fog = new THREE.Fog(initialTheme.fog, 6, 22);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, wWidth / wHeight, 0.1, 100);
    const startPoint = CINEMATIC_PRESETS[0];
    camera.position.copy(startPoint.dir).multiplyScalar(zoomLevelRef.current);
    camera.lookAt(startPoint.look);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(wWidth, wHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    containerRef.current.appendChild(renderer.domElement);

    // Procedural environment map rendering engine (No external .hdr dependence)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x050507);

    // Generate high intensity light boxes in environment skybox
    const reflectorPanelMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ceilingReflector = new THREE.Mesh(new THREE.BoxGeometry(15, 0.25, 15), reflectorPanelMat);
    ceilingReflector.position.set(0, 9, 0);
    envScene.add(ceilingReflector);

    const sideReflectorL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7, 14), reflectorPanelMat);
    sideReflectorL.position.set(-10, 3.5, 0);
    envScene.add(sideReflectorL);

    const sideReflectorR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7, 14), reflectorPanelMat);
    sideReflectorR.position.set(10, 3.5, 0);
    envScene.add(sideReflectorR);

    const generatedEnv = pmremGenerator.fromScene(envScene);
    scene.environment = generatedEnv.texture;

    // Ambient Lighting
    const ambientLight = new THREE.AmbientLight(initialTheme.ambient, 0.75);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    // Primary High Spotlight representing Overhead softbox
    const primarySpot = new THREE.SpotLight(0xfffdf6, initialTheme.spotIntensity);
    primarySpot.position.set(4, 9, 4);
    primarySpot.angle = Math.PI / 4.2;
    primarySpot.penumbra = 0.95;
    primarySpot.castShadow = true;
    primarySpot.shadow.mapSize.width = 2048;
    primarySpot.shadow.mapSize.height = 2048;
    primarySpot.shadow.bias = -0.0004;
    primarySpot.shadow.radius = 4.2;
    spotLightRef.current = primarySpot;
    scene.add(primarySpot);

    // Soft Fill Rim Lighting (moved directly behind at low soft intensity to prevent harsh back-light glare)
    const rimColorSource = new THREE.DirectionalLight(initialTheme.rim, 0.35);
    rimColorSource.position.set(0, 5.0, -9);
    rimLightRef.current = rimColorSource;
    scene.add(rimColorSource);

    // Warm Key Lighting
    const keyColorSource = new THREE.DirectionalLight(initialTheme.key, initialTheme.keyIntensity);
    keyColorSource.position.set(7, 5.0, 7);
    keyLightRef.current = keyColorSource;
    scene.add(keyColorSource);

    // Left Studio SpotLight & LED Softbox Rig
    const leftStudioLight = new THREE.SpotLight(0x3b82f6, 14.0, 30.0, Math.PI / 3.8, 0.65, 1.2);
    leftStudioLight.position.set(-6.0, 3.5, 2.0);
    leftStudioLight.castShadow = true;
    leftStudioLight.shadow.bias = -0.0003;
    const leftTarget = new THREE.Object3D();
    leftTarget.position.set(0, -0.2, 0);
    scene.add(leftTarget);
    leftStudioLight.target = leftTarget;
    leftStudioLightRef.current = leftStudioLight;
    scene.add(leftStudioLight);

    // Visible Left Studio LED Rig (Softbox panel)
    const rigGeomL = new THREE.BoxGeometry(0.3, 1.4, 0.9);
    const rigMatL = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const rigMeshL = new THREE.Mesh(rigGeomL, rigMatL);
    rigMeshL.position.copy(leftStudioLight.position);
    rigMeshL.lookAt(0, -0.2, 0);
    leftStudioRigRef.current = rigMeshL;
    scene.add(rigMeshL);

    // Right Studio SpotLight & LED Softbox Rig
    const rightStudioLight = new THREE.SpotLight(0xffedd5, 14.0, 30.0, Math.PI / 3.8, 0.65, 1.2);
    rightStudioLight.position.set(6.0, 3.5, 2.0);
    rightStudioLight.castShadow = true;
    rightStudioLight.shadow.bias = -0.0003;
    const rightTarget = new THREE.Object3D();
    rightTarget.position.set(0, -0.2, 0);
    scene.add(rightTarget);
    rightStudioLight.target = rightTarget;
    rightStudioLightRef.current = rightStudioLight;
    scene.add(rightStudioLight);

    // Visible Right Studio LED Rig (Softbox panel)
    const rigGeomR = new THREE.BoxGeometry(0.3, 1.4, 0.9);
    const rigMatR = new THREE.MeshBasicMaterial({ color: 0xffedd5 });
    const rigMeshR = new THREE.Mesh(rigGeomR, rigMatR);
    rigMeshR.position.copy(rightStudioLight.position);
    rigMeshR.lookAt(0, -0.2, 0);
    rightStudioRigRef.current = rigMeshR;
    scene.add(rigMeshR);

    // 1. Circular Overhead Studio Softbox Ceiling
    const visibleSoftboxGeom = new THREE.CircleGeometry(7.5, 64);
    const visibleSoftboxMat = new THREE.MeshBasicMaterial({
      color: initialTheme.ambient,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25
    });
    const visibleSoftbox = new THREE.Mesh(visibleSoftboxGeom, visibleSoftboxMat);
    visibleSoftbox.rotation.x = -Math.PI / 2;
    visibleSoftbox.position.set(0, 7.5, 0);
    softboxCeilingRef.current = visibleSoftbox;
    scene.add(visibleSoftbox);

    // 2. Base Ground Flooring (Infinite matte dark floor surrounding the podium)
    const flooringGeom = new THREE.PlaneGeometry(120, 120);
    const flooringMat = new THREE.MeshPhysicalMaterial({
      color: floorOverrideRef.current ?? initialTheme.floor,
      metalness: 0.85,
      roughness: 0.18
    });
    const flooringMesh = new THREE.Mesh(flooringGeom, flooringMat);
    flooringMesh.rotation.x = -Math.PI / 2;
    flooringMesh.position.y = -0.75;
    flooringMesh.receiveShadow = true;
    floorMeshRef.current = flooringMesh;
    scene.add(flooringMesh);

    // 3. Circular Showroom Display Podium (Stage Platform under the car)
    const podiumGeom = new THREE.CylinderGeometry(6.5, 6.8, 0.06, 64);
    const podiumMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.15
    });
    const podiumMesh = new THREE.Mesh(podiumGeom, podiumMat);
    podiumMesh.position.set(0, -0.78, 0);
    podiumMesh.receiveShadow = true;
    scene.add(podiumMesh);

    // 4. Glowing Studio LED Accent Ring surrounding the Stage Platform
    const ledRingGeom = new THREE.RingGeometry(6.5, 6.68, 64);
    const ledRingMat = new THREE.MeshBasicMaterial({
      color: initialTheme.key,
      side: THREE.DoubleSide
    });
    const ledRingMesh = new THREE.Mesh(ledRingGeom, ledRingMat);
    ledRingMesh.rotation.x = -Math.PI / 2;
    ledRingMesh.position.y = -0.749;
    ledRingMesh.renderOrder = 1;
    stageRingRef.current = ledRingMesh;
    scene.add(ledRingMesh);

    // 5. Curved Infinity Studio Backdrop Wall (Cyc Wall) enclosure behind car
    const cycWallGeom = new THREE.CylinderGeometry(24.0, 24.0, 16.0, 64, 1, true, Math.PI * 0.45, Math.PI * 1.1);
    const cycWallMat = new THREE.MeshStandardMaterial({
      color: 0x0a0f1d,
      roughness: 0.9,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    const cycWallMesh = new THREE.Mesh(cycWallGeom, cycWallMat);
    cycWallMesh.position.set(0, 7.0, -4.0);
    cycWallMesh.receiveShadow = true;
    cycWallRef.current = cycWallMesh;
    scene.add(cycWallMesh);

    // Astera Titan LED Strip Rim Lights (Vertical tubes around turntable at door height)
    const stripGroup = new THREE.Group();
    stripGroup.visible = false;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const tubeGeom = new THREE.CylinderGeometry(0.04, 0.04, 2.2, 16);
      const tubeMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffffff : 0xffedd5 });
      const tubeMesh = new THREE.Mesh(tubeGeom, tubeMat);
      tubeMesh.position.set(Math.cos(angle) * 5.6, 0.6, Math.sin(angle) * 5.6);
      stripGroup.add(tubeMesh);

      const tubePoint = new THREE.PointLight(i % 2 === 0 ? 0xffffff : 0xffedd5, 6.0, 5.0);
      tubePoint.position.copy(tubeMesh.position);
      stripGroup.add(tubePoint);
    }
    stripLightsGroupRef.current = stripGroup;
    scene.add(stripGroup);

    // Light Wrap Bounce V-Flats (White/Silver 4x8 ft reflection panels outside camera frame)
    const wrapGroup = new THREE.Group();
    wrapGroup.visible = false;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const flatGeom = new THREE.PlaneGeometry(1.4, 2.8);
      const flatMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
      const flatMesh = new THREE.Mesh(flatGeom, flatMat);
      flatMesh.position.set(Math.cos(angle) * 6.2, 1.0, Math.sin(angle) * 6.2);
      flatMesh.lookAt(0, 0.5, 0);
      wrapGroup.add(flatMesh);
    }
    lightWrapPanelsGroupRef.current = wrapGroup;
    scene.add(wrapGroup);

    // Chassis Underglow LED Light (embedded in stage floor for wheel well illumination)
    const underglow = new THREE.PointLight(0x00e5ff, 0.0, 7.0);
    underglow.position.set(0, -0.55, 0);
    underglowLightRef.current = underglow;
    scene.add(underglow);

    // Visual particles group (for burnout & exhaust)
    const exhaustParticlesGroup = new THREE.Group();
    particleGroupRef.current = exhaustParticlesGroup;
    scene.add(exhaustParticlesGroup);

    // Setup Model Loaders
    const carGroup = new THREE.Group();
    carGroupRef.current = carGroup;
    scene.add(carGroup);

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const accumulatedWheels: THREE.Object3D[] = [];
    const paintMeshes: THREE.Mesh[] = [];
    const lightGlassMeshes: THREE.Mesh[] = [];
    const accessoryMeshes: THREE.Mesh[] = [];

    loader.load(
      '/lincoln.glb',
      (gltf) => {
        const mainLoadedModel = gltf.scene;

        // Auto fitting calculations
        const boundingBox = new THREE.Box3().setFromObject(mainLoadedModel);
        const dimensionVector = boundingBox.getSize(new THREE.Vector3());
        const maximalDimension = Math.max(dimensionVector.x, dimensionVector.y, dimensionVector.z);
        const autoScalingRatio = 4.2 / maximalDimension;
        mainLoadedModel.scale.set(autoScalingRatio, autoScalingRatio, autoScalingRatio);

        // Calculate exact bounding box after scaling so tires rest precisely on top of the floor (y = -0.75)
        const afterScaleBox = new THREE.Box3().setFromObject(mainLoadedModel);
        const afterScaleCenter = afterScaleBox.getCenter(new THREE.Vector3());

        mainLoadedModel.position.x += -afterScaleCenter.x;
        mainLoadedModel.position.z += -afterScaleCenter.z;
        mainLoadedModel.position.y += (-0.75 - afterScaleBox.min.y);

        let detectedLDoor: THREE.Object3D | null = null;
        let detectedRDoor: THREE.Object3D | null = null;

        mainLoadedModel.traverse((node: any) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;

            const nameString = node.name.toLowerCase();
            const materialNameString = node.material?.name?.toLowerCase() || '';

            // Apply high spec car paint physical materials
            if (
              nameString.includes('body') ||
              nameString.includes('paint') ||
              nameString.includes('exterior') ||
              nameString.includes('car_paint') ||
              nameString.includes('chassis') ||
              materialNameString.includes('body') ||
              materialNameString.includes('paint') ||
              materialNameString.includes('exterior')
            ) {
              node.material = new THREE.MeshPhysicalMaterial({
                color: carColor,
                metalness: 0.1,
                roughness: 0.1,
                clearcoat: 1.0,
                clearcoatRoughness: 0.03
              });
              paintMeshes.push(node);
            }

            // Identify headlight glass bulbs
            if (
              nameString.includes('headlight') ||
              nameString.includes('glass') ||
              nameString.includes('lamp') ||
              nameString.includes('light')
            ) {
              lightGlassMeshes.push(node);
            }

            // Capture chrome trim, bumpers, grilles, hubcaps, metal accessories
            if (
              !paintMeshes.includes(node) &&
              !lightGlassMeshes.includes(node) &&
              (nameString.includes('chrome') ||
                nameString.includes('trim') ||
                nameString.includes('bumper') ||
                nameString.includes('grille') ||
                nameString.includes('wheel') ||
                nameString.includes('rim') ||
                nameString.includes('hub') ||
                nameString.includes('mirror') ||
                nameString.includes('ornament') ||
                nameString.includes('emblem') ||
                nameString.includes('metal') ||
                materialNameString.includes('chrome') ||
                materialNameString.includes('metal') ||
                materialNameString.includes('steel') ||
                materialNameString.includes('silver'))
            ) {
              accessoryMeshes.push(node);
            }

            // Capture doors
            if (nameString.includes('door') && !nameString.includes('handle') && !nameString.includes('trim')) {
              if (nameString.includes('left') || nameString.includes('l_')) {
                detectedLDoor = node;
              } else if (nameString.includes('right') || nameString.includes('r_')) {
                detectedRDoor = node;
              }
            }

            // Track individual wheel components for custom suspension rotation calculations
            if (nameString.includes('wheel') || nameString.includes('tyre') || nameString.includes('tire') || nameString.includes('rim')) {
              accumulatedWheels.push(node);

              // Auto-sort front wheels vs rear wheels for steering tracking
              const boundingWorldBox = new THREE.Box3().setFromObject(node);
              const worldCenter = boundingWorldBox.getCenter(new THREE.Vector3());

              if (worldCenter.z > 0.5) {
                // Front wheel (+Z is front of car)
                if (worldCenter.x < 0) {
                  wheelFrontLeftRef.current = node;
                } else {
                  wheelFrontRightRef.current = node;
                }
              } else {
                // Rear wheel (-Z is rear of car)
                if (worldCenter.x < 0) {
                  wheelRearLeftRef.current = node;
                } else {
                  wheelRearRightRef.current = node;
                }
              }
            }

            // Exhaust pipes positions identification
            if (nameString.includes('exhaust') || nameString.includes('muffler') || nameString.includes('tailpipe')) {
              const bounds = new THREE.Box3().setFromObject(node);
              const pos = bounds.getCenter(new THREE.Vector3());
              if (pos.x < 0) {
                exhaustPipeLeftRef.current = node;
              } else {
                exhaustPipeRightRef.current = node;
              }
            }
          }
        });

        // Hinge structural setup algorithm
        const wrapDoorHingePivot = (door: THREE.Object3D, left: boolean) => {
          const originalParent = door.parent;
          if (!originalParent) return null;

          const bounds = new THREE.Box3().setFromObject(door);
          const centerPos = bounds.getCenter(new THREE.Vector3());
          const dimensions = bounds.getSize(new THREE.Vector3());

          const customPivot = new THREE.Group();

          // Anchor front-outer edge corner of the door
          const anchorPointX = left ? centerPos.x - dimensions.x * 0.15 : centerPos.x + dimensions.x * 0.15;
          const anchorPointY = centerPos.y;
          const anchorPointZ = centerPos.z + dimensions.z * 0.45;

          customPivot.position.set(anchorPointX, anchorPointY, anchorPointZ);
          originalParent.add(customPivot);

          // Shift door relative to pivot space
          door.position.x -= anchorPointX;
          door.position.y -= anchorPointY;
          door.position.z -= anchorPointZ;
          customPivot.add(door);

          return customPivot;
        };

        if (detectedLDoor) leftDoorPivotRef.current = wrapDoorHingePivot(detectedLDoor, true);
        if (detectedRDoor) rightDoorPivotRef.current = wrapDoorHingePivot(detectedRDoor, false);

        bodyPaintMeshesRef.current = paintMeshes;
        glassLightMeshesRef.current = lightGlassMeshes;
        wheelsListRef.current = accumulatedWheels;
        accessoriesMeshesRef.current = accessoryMeshes;

        // Apply initial accessory trim finish
        let initColor = 0xffffff;
        let initMetal = 1.0;
        let initRough = 0.02;
        if (accessoriesOption === 'black_matte') {
          initColor = 0x111113;
          initMetal = 0.15;
          initRough = 0.82;
        } else if (accessoriesOption === 'platinum') {
          initColor = 0x94a3b8;
          initMetal = 0.85;
          initRough = 0.25;
        } else if (accessoriesOption === 'gold') {
          initColor = 0xd97706;
          initMetal = 0.95;
          initRough = 0.15;
        }
        accessoryMeshes.forEach((mesh) => {
          if (mesh.material) {
            if (!(mesh.material instanceof THREE.MeshPhysicalMaterial) && !(mesh.material instanceof THREE.MeshStandardMaterial)) {
              mesh.material = new THREE.MeshPhysicalMaterial({ color: initColor, metalness: initMetal, roughness: initRough });
            } else {
              const mat = mesh.material as any;
              if (mat.color) mat.color.setHex(initColor);
              mat.metalness = initMetal;
              mat.roughness = initRough;
              mat.needsUpdate = true;
            }
          }
        });

        // Create Exhaust Tailpipes if none detected in GLB (fallbacks at exact rear model dimensions along +Z)
        if (!exhaustPipeLeftRef.current) {
          const mockExhaustL = new THREE.Object3D();
          mockExhaustL.position.set(-0.65, -0.42, -2.15); // -Z is rear of car
          carGroup.add(mockExhaustL);
          exhaustPipeLeftRef.current = mockExhaustL;
        }
        if (!exhaustPipeRightRef.current) {
          const mockExhaustR = new THREE.Object3D();
          mockExhaustR.position.set(0.65, -0.42, -2.15); // -Z is rear of car
          carGroup.add(mockExhaustR);
          exhaustPipeRightRef.current = mockExhaustR;
        }

        // Forward Projecting Headlights (SpotLights) pointing along +Z directly out of the front quad headlamps
        const frontLSpot = new THREE.SpotLight(0xfffef3, headlightsOn ? 18.0 : 0.0, 20.0, Math.PI / 5.5, 0.45, 1.0);
        frontLSpot.position.set(-0.68, -0.12, 2.18);
        frontLSpot.castShadow = true;
        frontLSpot.shadow.bias = -0.0003;
        const beamTargetL = new THREE.Object3D();
        beamTargetL.position.set(-0.68, -0.25, 18.0);
        carGroup.add(beamTargetL);
        frontLSpot.target = beamTargetL;
        carGroup.add(frontLSpot);
        headlightsListRef.current.push(frontLSpot);

        const frontRSpot = new THREE.SpotLight(0xfffef3, headlightsOn ? 18.0 : 0.0, 20.0, Math.PI / 5.5, 0.45, 1.0);
        frontRSpot.position.set(0.68, -0.12, 2.18);
        frontRSpot.castShadow = true;
        frontRSpot.shadow.bias = -0.0003;
        const beamTargetR = new THREE.Object3D();
        beamTargetR.position.set(0.68, -0.25, 18.0);
        carGroup.add(beamTargetR);
        frontRSpot.target = beamTargetR;
        carGroup.add(frontRSpot);
        headlightsListRef.current.push(frontRSpot);

        // Low Glow Red Taillights (pointlights right at rear bumper -Z)
        const rearLPoint = new THREE.PointLight(0xff0000, headlightsOn ? 4.5 : 0.0, 4.0);
        rearLPoint.position.set(-0.72, 0.12, -2.18);
        carGroup.add(rearLPoint);
        taillightsListRef.current.push(rearLPoint);

        const rearRPoint = new THREE.PointLight(0xff0000, headlightsOn ? 4.5 : 0.0, 4.0);
        rearRPoint.position.set(0.72, 0.12, -2.18);
        carGroup.add(rearRPoint);
        taillightsListRef.current.push(rearRPoint);

        carGroup.add(mainLoadedModel);
        setIsLoadingModel(false);
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (error) => {
        console.error('Core GLTF retrieval fault triggered:', error);
        setIsLoadingModel(false);
      }
    );

    // Manual mouse pointer drags to rotate car. Auto-cancels cinematic preset
    let dynamicPreviousMousePos = { x: 0, y: 0 };

    const handleModelPointerDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      dynamicPreviousMousePos = { x: e.clientX, y: e.clientY };
      if (cinematicRef.current) {
        setCinematicMode(false);
        triggerUINotification('Cinematic Tour Deactivated via Manual Navigation Swipe.');
      }
    };

    const handleModelPointerMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !carGroup) return;
      const deltaRotationX = e.clientX - dynamicPreviousMousePos.x;
      const deltaRotationY = e.clientY - dynamicPreviousMousePos.y;

      carGroup.rotation.y += deltaRotationX * 0.006;
      // Adjust camera vertical height smoothly on vertical drag instead of tipping the car into the ground
      if (cameraRef.current) {
        cameraRef.current.position.y = Math.max(0.6, Math.min(6.5, cameraRef.current.position.y + deltaRotationY * 0.012));
        cameraRef.current.lookAt(0, -0.05, 0);
      }
      carGroup.rotation.x = 0; // Keep wheels firmly planted on the floor

      dynamicPreviousMousePos = { x: e.clientX, y: e.clientY };
    };

    const handleModelPointerUp = () => {
      isDraggingRef.current = false;
    };

    // Responsive Canvas Resize Listener
    const handleViewportResize = () => {
      if (!containerRef.current || !cameraRef.current || !renderer) return;
      const resizeW = containerRef.current.clientWidth;
      const resizeH = containerRef.current.clientHeight;

      cameraRef.current.aspect = resizeW / resizeH;
      cameraRef.current.updateProjectionMatrix();
      renderer.setSize(resizeW, resizeH);
    };

    // Scroll-wheel zoom (mouse wheel & trackpad pinch)
    const handleScrollZoom = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.35 : -0.35;
      const newZoom = Math.max(2.0, Math.min(9.0, zoomLevelRef.current + delta));
      zoomLevelRef.current = newZoom;
      setZoomLevel(newZoom);
    };

    const activeContainer = containerRef.current;
    activeContainer.addEventListener('mousedown', handleModelPointerDown);
    activeContainer.addEventListener('wheel', handleScrollZoom, { passive: false });
    window.addEventListener('mousemove', handleModelPointerMove);
    window.addEventListener('mouseup', handleModelPointerUp);
    window.addEventListener('resize', handleViewportResize);

    const animationClock = new THREE.Clock();
    let animationFrameId: number;

    const lerpingCamPosition = new THREE.Vector3();
    const lerpingCamLookTarget = new THREE.Vector3();

    // Standard ease interpolation function
    const easeInOutCubic = (t: number) => t < 0.5 ? 4.0 * t * t * t : 1.0 - Math.pow(-2.0 * t + 2.0, 3.0) / 2.0;

    // ---- Main Frame loop ----------------------------------------------------
    const performShowroomFrameCycle = () => {
      const frameDelta = Math.min(animationClock.getDelta(), 0.05);
      const runtimeElapsed = animationClock.getElapsedTime();

      // Exhaust and tire burnout particle generator
      if (driveModeRef.current) {
        const generationProbability = exhaustBurnoutModeRef.current ? 0.92 : 0.22;
        const particleScaleFactor = acceleratorActiveRef.current ? 2.5 : 1.0;

        if (Math.random() < generationProbability) {
          // Left & Right Muffler pipe coordinates
          const pLeftWorld = new THREE.Vector3();
          const pRightWorld = new THREE.Vector3();

          if (exhaustPipeLeftRef.current) exhaustPipeLeftRef.current.getWorldPosition(pLeftWorld);
          if (exhaustPipeRightRef.current) exhaustPipeRightRef.current.getWorldPosition(pRightWorld);

          // Exhaust puff vectors
          const generateExhaustPuff = (origin: THREE.Vector3) => {
            const size = 0.05 + Math.random() * 0.08;
            const geom = new THREE.SphereGeometry(size, 8, 8);
            const mat = new THREE.MeshBasicMaterial({
              color: exhaustBurnoutModeRef.current ? 0xe2e8f0 : 0x475569,
              transparent: true,
              opacity: 0.35,
              depthWrite: false,
              blending: THREE.NormalBlending
            });
            const pMesh = new THREE.Mesh(geom, mat);
            pMesh.position.copy(origin);
            exhaustParticlesGroup.add(pMesh);

            const initialVel = new THREE.Vector3(
              (Math.random() - 0.5) * 0.15,
              0.05 + Math.random() * 0.15,
              -0.2 - Math.random() * 0.3
            );

            smokeParticlesStackRef.current.push({
              pos: pMesh.position,
              vel: initialVel,
              size: size,
              maxSize: size * (3.0 + Math.random() * 3.0) * particleScaleFactor,
              alpha: 0.35,
              mesh: pMesh,
              age: 0,
              life: exhaustBurnoutModeRef.current ? 1.5 + Math.random() * 1.5 : 0.8 + Math.random() * 0.8
            });
          };

          generateExhaustPuff(pLeftWorld);
          generateExhaustPuff(pRightWorld);
        }

        // Extra tire burnout puff generator
        if (exhaustBurnoutModeRef.current && Math.random() < 0.6) {
          const rearLWorld = new THREE.Vector3();
          const rearRWorld = new THREE.Vector3();

          if (wheelRearLeftRef.current) wheelRearLeftRef.current.getWorldPosition(rearLWorld);
          if (wheelRearRightRef.current) wheelRearRightRef.current.getWorldPosition(rearRWorld);

          const generateTireBurnoutPuff = (origin: THREE.Vector3) => {
            const size = 0.1 + Math.random() * 0.15;
            const geom = new THREE.SphereGeometry(size, 8, 8);
            const mat = new THREE.MeshBasicMaterial({
              color: 0xf1f5f9,
              transparent: true,
              opacity: 0.5,
              depthWrite: false,
              blending: THREE.NormalBlending
            });
            const pMesh = new THREE.Mesh(geom, mat);
            pMesh.position.copy(origin).add(new THREE.Vector3(0, -0.2, 0));
            exhaustParticlesGroup.add(pMesh);

            const initialVel = new THREE.Vector3(
              (Math.random() - 0.5) * 0.4,
              0.1 + Math.random() * 0.4,
              (Math.random() - 0.5) * 0.4
            );

            smokeParticlesStackRef.current.push({
              pos: pMesh.position,
              vel: initialVel,
              size: size,
              maxSize: size * (4.0 + Math.random() * 5.0),
              alpha: 0.5,
              mesh: pMesh,
              age: 0,
              life: 2.0 + Math.random() * 2.0
            });
          };

          generateTireBurnoutPuff(rearLWorld);
          generateTireBurnoutPuff(rearRWorld);
        }
      }

      // Simulate dynamic engine throttle RPM fluctuations
      if (driveModeRef.current) {
        if (acceleratorActiveRef.current) {
          setSimulatedRPM((prev) => Math.min(prev + frameDelta * 7800, 6400 + Math.sin(runtimeElapsed * 80) * 150));
        } else {
          setSimulatedRPM((prev) => Math.max(prev - frameDelta * 4800, 850 + Math.sin(runtimeElapsed * 15) * 20));
        }
      } else {
        setSimulatedRPM(0);
      }

      // Cycle particle velocities
      const particles = smokeParticlesStackRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += frameDelta;

        if (p.age >= p.life) {
          exhaustParticlesGroup.remove(p.mesh);
          p.mesh.geometry.dispose();
          if (Array.isArray(p.mesh.material)) {
            p.mesh.material.forEach((m) => m.dispose());
          } else {
            p.mesh.material.dispose();
          }
          particles.splice(i, 1);
        } else {
          const completionFraction = p.age / p.life;
          p.pos.addScaledVector(p.vel, frameDelta);
          p.mesh.scale.setScalar(1.0 + completionFraction * (p.maxSize / p.size - 1.0));
          const mat = p.mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = p.alpha * (1.0 - completionFraction);
        }
      }

      // Handle custom camera interpolation transitions
      if (cinematicRef.current) {
        const pathState = cinematicStateRef.current;
        pathState.t += frameDelta;

        const currentFramePreset = CINEMATIC_PRESETS[pathState.index];
        const nextFramePreset = CINEMATIC_PRESETS[(pathState.index + 1) % CINEMATIC_PRESETS.length];
        const loopTotalDuration = currentFramePreset.hold + 2.0; // 2 seconds camera path transitions

        let lerpRatio = 0;
        if (pathState.t > currentFramePreset.hold) {
          lerpRatio = easeInOutCubic(Math.min((pathState.t - currentFramePreset.hold) / 2.0, 1.0));
        }

        // Interpolate camera direction & lookAt targets
        const startPosVec = currentFramePreset.dir.clone().multiplyScalar(currentFramePreset.dist);
        const endPosVec = nextFramePreset.dir.clone().multiplyScalar(nextFramePreset.dist);
        lerpingCamPosition.copy(startPosVec).lerp(endPosVec, lerpRatio);
        lerpingCamLookTarget.copy(currentFramePreset.look).lerp(nextFramePreset.look, lerpRatio);

        camera.position.copy(lerpingCamPosition);
        camera.lookAt(lerpingCamLookTarget);

        // Turn showroom spin speed down to avoid camera drift
        carGroup.rotation.y += 0.001;

        if (pathState.t >= loopTotalDuration) {
          pathState.t = 0;
          pathState.index = (pathState.index + 1) % CINEMATIC_PRESETS.length;
          setActivePresetIndex(pathState.index);
        }
      } else {
        // Normal orbital cameras
        const selectedPresetIndex = activePresetIndex !== null ? activePresetIndex : 0;
        const currentSelectedAngle = CINEMATIC_PRESETS[selectedPresetIndex];
        lerpingCamPosition.copy(currentSelectedAngle.dir).multiplyScalar(zoomLevelRef.current);
        camera.position.lerp(lerpingCamPosition, 0.14);
        camera.lookAt(currentSelectedAngle.look);

        if (autoRotateRef.current && !isDraggingRef.current) {
          carGroup.rotation.y += 0.0035;
        }
        carGroup.rotation.x = 0; // Keep chassis level with showroom floor
      }

      // Animate door spring hinges
      const lDoorTargetAngle = doorsOpenRef.current ? -Math.PI / 4.5 : 0;
      const rDoorTargetAngle = doorsOpenRef.current ? Math.PI / 4.5 : 0;
      if (leftDoorPivotRef.current) {
        leftDoorPivotRef.current.rotation.y += (lDoorTargetAngle - leftDoorPivotRef.current.rotation.y) * 0.08;
      }
      if (rightDoorPivotRef.current) {
        rightDoorPivotRef.current.rotation.y += (rDoorTargetAngle - rightDoorPivotRef.current.rotation.y) * 0.08;
      }

      // Front wheel steering kinematics
      const steerRad = (steeringAngleRef.current * Math.PI) / 180;
      if (wheelFrontLeftRef.current) {
        wheelFrontLeftRef.current.rotation.y = steerRad;
      }
      if (wheelFrontRightRef.current) {
        wheelFrontRightRef.current.rotation.y = steerRad;
      }

      // Adjust chassis height suspension
      if (carGroupRef.current) {
        carGroupRef.current.position.y += (suspensionHeightRef.current - carGroupRef.current.position.y) * 0.08;
      }

      // Rotate wheel tires during active drive/spin cycles
      if (wheelsListRef.current.length > 0) {
        const baseWheelSpinRate = driveModeRef.current ? (simulatedRPM / 450) + 1.0 : (autoRotateRef.current ? 0.35 : 0);
        wheelsListRef.current.forEach((w) => {
          w.rotation.x += baseWheelSpinRate * frameDelta * 4.0;
        });
      }

      // Render cycle
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(performShowroomFrameCycle);
    };

    performShowroomFrameCycle();

    return () => {
      activeContainer.removeEventListener('mousedown', handleModelPointerDown);
      activeContainer.removeEventListener('wheel', handleScrollZoom);
      window.removeEventListener('mousemove', handleModelPointerMove);
      window.removeEventListener('mouseup', handleModelPointerUp);
      window.removeEventListener('resize', handleViewportResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      if (activeContainer.contains(renderer.domElement)) activeContainer.removeChild(renderer.domElement);
      if (engineOscSubRef.current) { engineOscSubRef.current.stop(); engineOscSubRef.current.disconnect(); }
      if (engineOscSawRef.current) { engineOscSawRef.current.stop(); engineOscSawRef.current.disconnect(); }
      if (engineOscSineRef.current) { engineOscSineRef.current.stop(); engineOscSineRef.current.disconnect(); }
      if (engineLfoRef.current) { engineLfoRef.current.stop(); engineLfoRef.current.disconnect(); }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync interactive lights
  useEffect(() => {
    headlightsListRef.current.forEach((light) => {
      light.intensity = headlightsOn ? 18.0 : 0.0;
    });
    headlightsVolumetricListRef.current.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = headlightsOn ? 0.06 : 0.0;
    });
    taillightsListRef.current.forEach((light) => {
      light.intensity = headlightsOn ? 4.5 : 0.0;
    });
    glassLightMeshesRef.current.forEach((mesh) => {
      if (mesh.material) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(headlightsOn ? 0xfffdd5 : 0x000000);
        mat.emissiveIntensity = headlightsOn ? 4.5 : 0.0;
      }
    });
  }, [headlightsOn]);

  // Sync themes parameters dynamically
  useEffect(() => {
    const selectedTheme = THEMES[themeIndex];
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(selectedTheme.bg);
      if (sceneRef.current.fog) {
        sceneRef.current.fog.color.setHex(selectedTheme.fog);
      }
    }
    if (floorMeshRef.current) {
      const floorCol = floorOverride !== null ? floorOverride : selectedTheme.floor;
      (floorMeshRef.current.material as THREE.MeshPhysicalMaterial).color.setHex(floorCol);
    }
    if (ambientLightRef.current) ambientLightRef.current.color.setHex(selectedTheme.ambient);
    if (rimLightRef.current) {
      rimLightRef.current.color.setHex(selectedTheme.rim);
      rimLightRef.current.intensity = selectedTheme.rimIntensity;
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.setHex(selectedTheme.key);
      keyLightRef.current.intensity = selectedTheme.keyIntensity;
    }
    if (spotLightRef.current) {
      spotLightRef.current.color.setHex(selectedTheme.key);
      spotLightRef.current.intensity = selectedTheme.spotIntensity;
    }
    if (softboxCeilingRef.current) {
      (softboxCeilingRef.current.material as THREE.MeshBasicMaterial).color.setHex(selectedTheme.ambient);
    }
    if (stageRingRef.current) {
      (stageRingRef.current.material as THREE.MeshBasicMaterial).color.setHex(selectedTheme.key);
    }
  }, [themeIndex, floorOverride]);

  // Zoom controllers
  const triggerZoomIn = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomLevel((z) => Math.max(z - 0.7, 2.0));
  };
  const triggerZoomOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomLevel((z) => Math.min(z + 0.7, 9.0));
  };

  const toggleSoundEngineV8 = (e: React.MouseEvent) => {
    e.stopPropagation();
    setupProceduralV8EngineSynth();
    setDriveMode((prev) => !prev);
  };

  const jumpToAnglePreset = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    setCinematicMode(false);
    setActivePresetIndex(idx);

    const cameraPoint = CINEMATIC_PRESETS[idx];
    if (cameraRef.current) {
      cameraRef.current.position.copy(cameraPoint.dir).multiplyScalar(zoomLevel);
      cameraRef.current.lookAt(cameraPoint.look);
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden select-none bg-slate-950 font-sans text-slate-100">
      {/* 1. Loading Splash Screen */}
      {isLoadingModel && (
        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-6 z-50 transition-opacity duration-500">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 border-4 border-slate-900 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-blue-500 border-r-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono font-bold text-blue-400">{loadProgress}%</span>
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-xl font-extrabold uppercase tracking-widest text-white">CARCARE PRO 3D SHOWROOM</h1>
            <p className="text-xs text-slate-400 font-mono">RETRIEVING LINCOLN CONTINENTAL MARK V ASSETS</p>
          </div>
        </div>
      )}

      {/* 2. Interactive 3D WebGL Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* 3. Floating Alert notifications */}
      {alertNotification && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-50 bg-slate-900/90 border border-blue-500/30 px-5 py-2.5 rounded-full shadow-2xl backdrop-blur-xl flex items-center gap-3 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <p className="text-xs font-mono font-semibold tracking-wide text-blue-300 uppercase">{alertNotification}</p>
        </div>
      )}

      {/* 4. Top Navigation Status HUD */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none hidden md:flex flex-col gap-1.5 bg-slate-950/80 p-4 border border-white/5 rounded-xl backdrop-blur-md">
        <p className="text-[10px] font-black tracking-widest text-blue-400 uppercase">TELEMETRY DATA FEED</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs">
          <span className="text-slate-400">STATUS:</span>
          <span className={driveMode ? 'text-emerald-400 font-bold animate-pulse' : 'text-slate-500 font-bold'}>
            {driveMode ? 'ENGINE ACTIVE' : 'SYSTEM IDLE'}
          </span>
          <span className="text-slate-400">ENGINE RPM:</span>
          <span className={simulatedRPM > 3000 ? 'text-red-400 font-bold' : simulatedRPM > 0 ? 'text-blue-400' : 'text-slate-500'}>
            {simulatedRPM > 0 ? `${simulatedRPM.toFixed(0)} RPM` : 'OFF'}
          </span>
          <span className="text-slate-400">STEERING:</span>
          <span className="text-slate-300">{steeringAngle.toFixed(0)}° Angle</span>
          <span className="text-slate-400">CHASSIS:</span>
          <span className="text-slate-300">{suspensionHeight === 0 ? 'NORMAL' : suspensionHeight > 0 ? 'SUSPENSION HIGH' : 'SUSPENSION LOW'}</span>
        </div>
      </div>

      {/* 5. Customizer Dashboard Side Control Dock (Popups drawer resolved correctly) */}
      <div
        className={`absolute bottom-6 right-6 w-96 max-h-[82vh] bg-slate-950/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl pointer-events-auto z-40 overflow-hidden flex flex-col transition-all duration-500 transform ${
          uiVisible && !uiCollapsed ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
        }`}
        onMouseDown={(e) => e.stopPropagation()} // Stop canvas rotations when manipulating controls
        onTouchStart={(e) => e.stopPropagation()}
      >
        {/* Dock Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
          <div>
            <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">SHOWROOM CONFIGURATOR</span>
            <h2 className="text-sm font-extrabold text-white tracking-wide uppercase mt-0.5">CONTINENTAL MARK V</h2>
          </div>
          <button
            onClick={() => setUiCollapsed(true)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer transition-colors"
          >
            ✖
          </button>
        </div>

        {/* Dynamic Category Selector Menu tabs */}
        <div className="flex border-b border-white/5 bg-slate-950/50 text-[10px] font-bold text-slate-400">
          <button
            onClick={() => setActiveMenuTab('paint')}
            className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
              activeMenuTab === 'paint' ? 'border-blue-500 text-white bg-white/5' : 'border-transparent hover:text-white'
            }`}
          >
            🎨 PAINT
          </button>
          <button
            onClick={() => setActiveMenuTab('lighting')}
            className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
              activeMenuTab === 'lighting' ? 'border-blue-500 text-white bg-white/5' : 'border-transparent hover:text-white'
            }`}
          >
            💡 LIGHTS
          </button>
          <button
            onClick={() => setActiveMenuTab('kinematics')}
            className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
              activeMenuTab === 'kinematics' ? 'border-blue-500 text-white bg-white/5' : 'border-transparent hover:text-white'
            }`}
          >
            ⚙️ SETUP
          </button>
          <button
            onClick={() => setActiveMenuTab('engine')}
            className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
              activeMenuTab === 'engine' ? 'border-blue-500 text-white bg-white/5' : 'border-transparent hover:text-white'
            }`}
          >
            🔊 V8
          </button>
          <button
            onClick={() => setActiveMenuTab('specs')}
            className={`flex-1 py-3 text-center border-b-2 cursor-pointer transition-all ${
              activeMenuTab === 'specs' ? 'border-blue-500 text-white bg-white/5' : 'border-transparent hover:text-white'
            }`}
          >
            📄 SPECS
          </button>
        </div>

        {/* Dynamic Content Drawer */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[50vh] scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          
          {/* TAB 1: PAINT CONFIGS */}
          {activeMenuTab === 'paint' && (
            <div className="space-y-4">
              {/* Presets Grid */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Design Schemes</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                  {DESIGN_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => selectDesignPreset(p)}
                      className="p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-left flex items-center gap-2 cursor-pointer"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: `#${p.paint.toString(16)}` }} />
                      <span className="truncate">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Paint Colors */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Paint Palette</span>
                <div className="flex flex-wrap gap-2.5">
                  {COLORS.map((col) => (
                    <button
                      key={col.name}
                      onClick={() => {
                        setCarColor(col.threeHex);
                        triggerUINotification(`Chassis Paint altered to: "${col.name}"`);
                      }}
                      title={col.name}
                      style={{ backgroundColor: col.hex }}
                      className={`w-8 h-8 rounded-full border transition-all duration-200 cursor-pointer hover:scale-110 ${
                        carColor === col.threeHex ? 'border-white ring-4 ring-blue-500/40 scale-110 shadow-lg shadow-blue-500/20' : 'border-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Clearcoat Shaders Finish */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lacquers & Finishes</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                  {FINISHES.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        setPaintFinish(f.id);
                        triggerUINotification(`Clearcoat Finish updated: "${f.name}"`);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        paintFinish === f.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accessories & Trim Finish Option */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accessories & Trim Finish</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                  {[
                    { id: 'chrome', name: '✨ High Chrome Polish' },
                    { id: 'black_matte', name: '🖤 Black Matte Trim' },
                    { id: 'platinum', name: '🛡️ Satin Platinum' },
                    { id: 'gold', name: '🏆 Vintage Gold / Bronze' }
                  ].map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setAccessoriesOption(acc.id as any);
                        triggerUINotification(`Accessories trim finish changed to "${acc.name}".`);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        accessoriesOption === acc.id ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
                      }`}
                    >
                      {acc.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIGHTING CONFIGS */}
          {activeMenuTab === 'lighting' && (
            <div className="space-y-4">
              {/* One-Click Master Pro Studio Auto Mode */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-900/60 via-slate-900 to-amber-900/60 border border-blue-500/40 shadow-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white flex items-center gap-1.5">
                    ✨ PRO STUDIO AUTO MODE
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[9px] font-bold border border-blue-500/30">One-Click Setup</span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Automatically configures a dark high-contrast pitch-black backdrop, deep reflective charcoal floor, and powerful dual Electric-Cyan (left) & Luxury Gold (right) studio highlights.
                </p>
                <button
                  onClick={activateAutoStudioMode}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-amber-600 hover:from-blue-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-lg shadow-blue-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  ⚡ ACTIVATE AUTO PRO STUDIO SETUP
                </button>
              </div>

              {/* Matte Black Commercial Studio Rotation Ad Suite */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 via-zinc-950 to-neutral-900 border border-amber-500/50 shadow-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black tracking-widest text-amber-400 uppercase">COMMERCIAL AD PRODUCTION</span>
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                      🎬 MATTE BLACK STUDIO ROTATION AD
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30">Hero Ad Spec</span>
                </div>

                <p className="text-[10px] text-slate-300 leading-relaxed">
                  Full 360-degree light wrap on turntable with 6 vertical Astera Titan LED tubes & bounce V-flats. Defines matte black body lines via smooth gradients & edge separation.
                </p>

                <button
                  onClick={activateCommercialAdMode}
                  className="w-full py-3 rounded-lg bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-extrabold text-xs shadow-xl shadow-amber-500/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  ⚡ ACTIVATE FULL MATTE BLACK COMMERCIAL SETUP
                </button>

                {/* Commercial Elements Controls */}
                <div className="grid grid-cols-1 gap-2 pt-1 border-t border-white/5 text-[10px] font-bold">
                  <button
                    onClick={() => setCommercialAdMode(!commercialAdMode)}
                    className={`p-2.5 rounded border flex items-center justify-between transition-all cursor-pointer ${
                      commercialAdMode ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-extrabold' : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <span>💡 Astera Strip Tubes & Light Wrap V-Flats</span>
                    <span className="px-2 py-0.5 rounded bg-black/40 border border-white/10">{commercialAdMode ? 'ACTIVE' : 'OFF'}</span>
                  </button>

                  <div className="p-2.5 rounded bg-white/5 border border-white/10 flex items-center justify-between">
                    <span className="text-slate-300 font-semibold">Underglow Accent Strip:</span>
                    <div className="flex gap-2">
                      {[
                        { name: 'Cyan Accent', hex: 0x00e5ff },
                        { name: 'Crimson Red', hex: 0xff003c },
                        { name: 'Luxury Amber', hex: 0xffb703 },
                        { name: 'Off / Pure Dark', hex: 0x000000 }
                      ].map((col) => (
                        <button
                          key={col.name}
                          onClick={() => setUnderglowColor(col.hex)}
                          title={col.name}
                          style={{ backgroundColor: col.hex === 0 ? '#111' : `#${col.hex.toString(16).padStart(6, '0')}` }}
                          className={`w-5 h-5 rounded-full border transition-all ${underglowColor === col.hex ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20'}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5-Step Commercial Shot Sequence Player */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Commercial Ad Shot Sequence Player</span>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
                    <button
                      onClick={() => triggerCommercialShotStep(1)}
                      className="p-2 rounded bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-200 text-left transition-all cursor-pointer truncate"
                    >
                      1️⃣ Silhouette Trace (Dark)
                    </button>
                    <button
                      onClick={() => triggerCommercialShotStep(2)}
                      className="p-2 rounded bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-200 text-left transition-all cursor-pointer truncate"
                    >
                      2️⃣ Turntable Slow Reveal
                    </button>
                    <button
                      onClick={() => triggerCommercialShotStep(3)}
                      className="p-2 rounded bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-200 text-left transition-all cursor-pointer truncate"
                    >
                      3️⃣ Macro Detail Insert
                    </button>
                    <button
                      onClick={() => triggerCommercialShotStep(4)}
                      className="p-2 rounded bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-amber-300 text-left transition-all cursor-pointer truncate"
                    >
                      4️⃣ Hero 3/4 Power Stance
                    </button>
                  </div>
                </div>
              </div>

              {/* Studio lighting environment themes */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Studio Environments</span>
                <div className="space-y-2">
                  {THEMES.map((t, idx) => (
                    <button
                      key={t.name}
                      onClick={() => {
                        setThemeIndex(idx);
                        triggerUINotification(`Active Studio Theme: "${t.name}"`);
                      }}
                      className={`w-full p-3 rounded-lg border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        themeIndex === idx ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ backgroundColor: `#${t.bg.toString(16)}` }} />
                        <span className="text-xs font-extrabold">{t.name}</span>
                      </div>
                      <p className={`text-[9px] ${themeIndex === idx ? 'text-blue-100' : 'text-slate-400'}`}>{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Polished mirror showroom floors */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reflective Showroom Floor Color</span>
                <div className="flex flex-wrap gap-2.5">
                  {FLOOR_SWATCHES.map((f) => (
                    <button
                      key={f.name}
                      onClick={() => {
                        setFloorOverride(f.hex);
                        triggerUINotification(f.hex === null ? 'Synced Floor Color to Theme Default' : `Chamber Floor Finish set to: "${f.name}"`);
                      }}
                      title={f.name}
                      style={{ backgroundColor: f.hex === null ? 'transparent' : `#${f.hex.toString(16)}` }}
                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer hover:scale-110 ${
                        floorOverride === f.hex ? 'border-white ring-4 ring-blue-500/40 scale-110' : 'border-white/10'
                      }`}
                    >
                      {f.hex === null ? '⚙️' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Studio Rig Left Settings */}
              <div className="space-y-3 border-t border-white/5 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">💡 Left Studio Rig Controls</span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { name: 'Cold Blue', hex: 0x3b82f6 },
                      { name: 'Pure White', hex: 0xffffff },
                      { name: 'Warm Gold', hex: 0xffedd5 },
                      { name: 'Neon Magenta', hex: 0xdb2777 }
                    ].map((col) => (
                      <button
                        key={col.name}
                        onClick={() => setLeftLightColor(col.hex)}
                        title={col.name}
                        style={{ backgroundColor: `#${col.hex.toString(16).padStart(6, '0')}` }}
                        className={`w-5 h-5 rounded-full border transition-all ${leftLightColor === col.hex ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20'}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[10px] font-bold">
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Brightness:</span>
                      <span className="text-white">{leftLightIntensity.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="0.5"
                      value={leftLightIntensity}
                      onChange={(e) => setLeftLightIntensity(parseFloat(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Distance (X):</span>
                      <span className="text-white">{leftLightDistance.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="2.5"
                      max="12"
                      step="0.5"
                      value={leftLightDistance}
                      onChange={(e) => setLeftLightDistance(parseFloat(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Height (Angle):</span>
                      <span className="text-white">{leftLightHeight.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="8.0"
                      step="0.5"
                      value={leftLightHeight}
                      onChange={(e) => setLeftLightHeight(parseFloat(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Close Angle (Z):</span>
                      <span className="text-white">{leftLightZ.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="-6.0"
                      max="6.0"
                      step="0.5"
                      value={leftLightZ}
                      onChange={(e) => setLeftLightZ(parseFloat(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Studio Rig Right Settings */}
              <div className="space-y-3 border-t border-white/5 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">💡 Right Studio Rig Controls</span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { name: 'Warm Gold', hex: 0xffedd5 },
                      { name: 'Pure White', hex: 0xffffff },
                      { name: 'Cold Blue', hex: 0x3b82f6 },
                      { name: 'Sunset Orange', hex: 0xf97316 }
                    ].map((col) => (
                      <button
                        key={col.name}
                        onClick={() => setRightLightColor(col.hex)}
                        title={col.name}
                        style={{ backgroundColor: `#${col.hex.toString(16).padStart(6, '0')}` }}
                        className={`w-5 h-5 rounded-full border transition-all ${rightLightColor === col.hex ? 'border-white ring-2 ring-white/50 scale-110' : 'border-white/20'}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[10px] font-bold">
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Brightness:</span>
                      <span className="text-white">{rightLightIntensity.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      step="0.5"
                      value={rightLightIntensity}
                      onChange={(e) => setRightLightIntensity(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Distance (X):</span>
                      <span className="text-white">{rightLightDistance.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="2.5"
                      max="12"
                      step="0.5"
                      value={rightLightDistance}
                      onChange={(e) => setRightLightDistance(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Height (Angle):</span>
                      <span className="text-white">{rightLightHeight.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="8.0"
                      step="0.5"
                      value={rightLightHeight}
                      onChange={(e) => setRightLightHeight(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Close Angle (Z):</span>
                      <span className="text-white">{rightLightZ.toFixed(1)}m</span>
                    </div>
                    <input
                      type="range"
                      min="-6.0"
                      max="6.0"
                      step="0.5"
                      value={rightLightZ}
                      onChange={(e) => setRightLightZ(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KINEMATICS & PERFORMANCE TUNING */}
          {activeMenuTab === 'kinematics' && (
            <div className="space-y-4">
              {/* Steer slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>STEERING KINEMATICS</span>
                  <span className="font-mono text-blue-400">{steeringAngle > 0 ? `+${steeringAngle}° Right` : steeringAngle < 0 ? `${steeringAngle}° Left` : '0° Center'}</span>
                </div>
                <input
                  type="range"
                  min="-30"
                  max="30"
                  value={steeringAngle}
                  onChange={(e) => setSteeringAngle(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              {/* Suspension Height Slider */}
              <div className="space-y-1.5 border-t border-white/5 pt-3">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>HYDRAULIC SUSPENSION SYSTEM</span>
                  <span className="font-mono text-blue-400">
                    {suspensionHeight > 0 ? `+${(suspensionHeight * 100).toFixed(0)}mm High` : suspensionHeight < 0 ? `${(suspensionHeight * 100).toFixed(0)}mm Low` : 'Factory standard'}
                  </span>
                </div>
                <input
                  type="range"
                  min="-0.08"
                  max="0.08"
                  step="0.01"
                  value={suspensionHeight}
                  onChange={(e) => setSuspensionHeight(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[8px] font-bold text-slate-500">
                  <span>LOWRIDER HEIGHT</span>
                  <span>STOCK HEIGHT</span>
                  <span>OFF-ROAD HEIGHT</span>
                </div>
              </div>

              {/* Active physical actions */}
              <div className="space-y-2 border-t border-white/5 pt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Showroom Platform Control</span>
                <div className="grid grid-cols-1 gap-2 text-[10px] font-bold">
                  <button
                    onClick={() => setAutoRotate(!autoRotate)}
                    disabled={cinematicMode}
                    className={`w-full p-2.5 rounded-lg border text-center transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed ${
                      autoRotate ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
                    }`}
                  >
                    {autoRotate ? '🔄 ROTATE PLATFORM' : '🔄 FREE CAMERA'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PROCEDURAL V8 SOUND ENGINE CONFIGS */}
          {activeMenuTab === 'engine' && (
            <div className="space-y-4">
              {/* Primary V8 Ignition Toggle */}
              <div className="bg-slate-900/60 p-4 border border-white/5 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black text-blue-400 tracking-wider uppercase">SYNTHESIZED V8 AUDIO ENGINE</span>
                    <p className="text-xs font-extrabold text-white">IGNITION COIL ACTUATOR</p>
                  </div>
                  <button
                    onClick={(e) => {
                      toggleSoundEngineV8(e);
                      triggerUINotification(driveMode ? 'Engine Block Solenoids powered down.' : 'Ignition fires! V8 big block starts.');
                    }}
                    className={`p-3 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                      driveMode ? 'bg-red-600 hover:bg-red-700 text-white ring-4 ring-red-500/30' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    ⚡
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 font-medium">
                  Generates an engine audio cycle based on big block cylinder dimensions entirely within WebAudio API.
                </p>
              </div>

              {/* Dynamic RPM Acceleration Panel */}
              {driveMode && (
                <div className="space-y-3 border-t border-white/5 pt-3 animate-fade-in">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                    <span>V8 ACCELERATOR DRIVE PEDAL</span>
                    <span className="font-mono text-red-400">{simulatedRPM.toFixed(0)} RPM</span>
                  </div>

                  {/* Throttle dial */}
                  <div className="w-full bg-slate-900 border border-white/5 rounded-xl p-3 flex flex-col items-center gap-2">
                    <div className="w-full h-2 bg-slate-850 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 via-yellow-500 to-red-500 transition-all duration-75"
                        style={{ width: `${(simulatedRPM / 6550) * 100}%` }}
                      />
                    </div>

                    <button
                      onMouseDown={() => setAcceleratorActive(true)}
                      onMouseUp={() => setAcceleratorActive(false)}
                      onTouchStart={() => setAcceleratorActive(true)}
                      onTouchEnd={() => setAcceleratorActive(false)}
                      className="w-full py-4 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-98 font-black text-xs text-white tracking-widest cursor-pointer select-none transition-all shadow-xl"
                    >
                      🔥 FLOOR THROTTLE PEDAL
                    </button>
                  </div>

                  {/* Tire Burnout Smoke Trigger */}
                  <div className="flex items-center justify-between border border-white/5 p-3 rounded-lg bg-slate-950/40 text-xs font-bold text-slate-400">
                    <div className="space-y-0.5">
                      <span>BURN-OUT SMOKE SYSTEM</span>
                      <p className="text-[8px] text-slate-500 font-medium">Overloads rear exhaust system & generates tire smoke particles.</p>
                    </div>
                    <button
                      onClick={() => setExhaustBurnoutMode(!exhaustBurnoutMode)}
                      className={`px-3 py-1.5 rounded text-[10px] cursor-pointer transition-all ${
                        exhaustBurnoutMode ? 'bg-red-600 border border-red-500 text-white' : 'bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300'
                      }`}
                    >
                      {exhaustBurnoutMode ? 'BURNOUT ON' : 'BURNOUT OFF'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: TECHNICAL SPECIFICATIONS SHEET */}
          {activeMenuTab === 'specs' && (
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">1970s Factory Dimensions</span>
              <div className="space-y-1.5 font-mono text-[11px]">
                {VEHICLE_SPECIFICATIONS.map((spec) => (
                  <div key={spec.label} className="flex justify-between border-b border-white/5 pb-1 gap-4">
                    <span className="text-slate-400 truncate">{spec.label}:</span>
                    <span className="text-slate-200 text-right font-semibold">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cinematic tour triggers block */}
        <div className="p-4 border-t border-white/5 bg-slate-900/20 text-[10px] font-bold text-slate-400 flex flex-col gap-2">
          <button
            onClick={() => {
              setCinematicMode(!cinematicMode);
              triggerUINotification(cinematicMode ? 'orbital camera unlocked.' : 'Cinematic sweeping sequence playing.');
            }}
            className={`w-full p-2.5 rounded-lg border text-center transition-all cursor-pointer font-extrabold tracking-widest ${
              cinematicMode ? 'bg-purple-600 border-purple-500 text-white animate-pulse shadow-lg shadow-purple-600/35' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
            }`}
          >
            {cinematicMode ? '🎬 CINEMATIC FLIGHT ACTIVE' : '🎬 PLAY CINEMATIC SWEEP TOUR'}
          </button>
        </div>
      </div>

      {/* 6. Dashboard Cinematic Camera viewpoint strip (Bottom overlay panel) */}
      <div
        className={`absolute bottom-6 left-6 right-6 md:right-auto md:w-96 z-10 bg-slate-950/80 backdrop-blur-xl border border-white/10 p-4 rounded-xl flex flex-col gap-2.5 transition-all duration-500 transform ${
          uiVisible && !uiCollapsed ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
        }`}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        <span className="text-[9px] font-black text-blue-400 tracking-widest uppercase">CAMERA VIEWPOINTS DOCK</span>
        <div className="grid grid-cols-3 gap-1.5 text-[9px] font-bold">
          {CINEMATIC_PRESETS.map((preset, idx) => (
            <button
              key={preset.id}
              onClick={(e) => {
                jumpToAnglePreset(e, idx);
                triggerUINotification(`Repositioning Lens to: "${preset.name}" viewpoint.`);
              }}
              className={`p-2 rounded-lg border text-center truncate transition-colors cursor-pointer ${
                activePresetIndex === idx && !cinematicMode
                  ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                  : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'
              }`}
            >
              📷 {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* 7. Floating control utility parameters overlay */}
      <div className="absolute top-6 right-6 z-10 flex flex-col items-end gap-3" onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
        {/* Toggle configurator hide/minimize */}
        <button
          onClick={() => {
            setUiCollapsed(!uiCollapsed);
            setUiVisible(true);
          }}
          className="p-3 rounded-full bg-slate-900/95 border border-white/10 hover:bg-slate-800 text-white cursor-pointer transition-all shadow-xl hover:scale-105 active:scale-95 z-30"
          title={uiCollapsed ? 'Expand Customizer' : 'Collapse Customizer'}
        >
          {uiCollapsed ? '⚙️' : '✖'}
        </button>

        {/* Quick Zoom Tools */}
        <div className="flex flex-col gap-1 rounded-xl overflow-hidden shadow-2xl border border-white/5 bg-slate-950/90 p-1">
          <button
            onClick={triggerZoomIn}
            className="p-2.5 hover:bg-white/5 text-slate-300 hover:text-white cursor-pointer rounded-lg text-xs font-black"
            title="Zoom In"
          >
            ➕
          </button>
          <button
            onClick={triggerZoomOut}
            className="p-2.5 hover:bg-white/5 text-slate-300 hover:text-white cursor-pointer rounded-lg text-xs font-black"
            title="Zoom Out"
          >
            ➖
          </button>
        </div>
      </div>

      {/* 8. Quick Showroom Action Dock (when customizer sidebar is collapsed) */}
      {uiCollapsed && (
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-2 bg-slate-950/90 border border-white/10 px-4 py-2.5 rounded-full shadow-2xl backdrop-blur-xl max-w-[95vw]">
          <button
            onClick={() => {
              setUiCollapsed(false);
              setUiVisible(true);
            }}
            className="px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-blue-500/25 cursor-pointer"
          >
            🎨 Customize & Specs
          </button>

          <button
            onClick={activateAutoStudioMode}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-amber-600 hover:from-blue-500 hover:to-amber-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-blue-500/25 cursor-pointer"
          >
            ✨ Auto Studio Lighting
          </button>

          <button
            onClick={activateCommercialAdMode}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/30 cursor-pointer animate-pulse"
          >
            🎬 Matte Black Commercial Ad
          </button>

          <button
            onClick={(e) => toggleSoundEngineV8(e)}
            className={`px-3.5 py-1.5 rounded-full font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              driveMode ? 'bg-red-600 text-white animate-pulse shadow-lg shadow-red-600/30' : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            ⚡ {driveMode ? 'Stop V8 Engine' : 'Start V8 Engine'}
          </button>

          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3.5 py-1.5 rounded-full font-extrabold text-xs transition-all cursor-pointer ${
              autoRotate ? 'bg-white/20 text-white' : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            🔄 {autoRotate ? 'Spin On' : 'Spin Off'}
          </button>

          <button
            onClick={() => setCinematicMode(!cinematicMode)}
            className={`px-3.5 py-1.5 rounded-full font-extrabold text-xs transition-all cursor-pointer ${
              cinematicMode ? 'bg-purple-600 text-white animate-pulse shadow-lg shadow-purple-600/30' : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            🎬 Tour
          </button>
        </div>
      )}

      {/* 9. Interaction tips */}
      {!cinematicMode && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-none z-10 hidden md:block">
          <span className="text-[10px] font-semibold text-slate-400 bg-slate-950/80 px-4 py-1.5 border border-white/5 rounded-full backdrop-blur-md">
            🖱️ CLICK & HOLD DRAG MOUSE TO SWIPE ROTATE • SCROLL TO ZOOM
          </span>
        </div>
      )}
    </div>
  );
}