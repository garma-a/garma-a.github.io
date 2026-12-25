<script>
	import { onMount, createEventDispatcher } from "svelte";
	import * as THREE from "three";

	const dispatch = createEventDispatcher();

	let container;
	let reqFrame;
	let observer;
	let isMobile = false;

	// Animation state
	const STATES = {
		WORKING: 'working',
		PUSHED: 'pushed',
		RECOVERING: 'recovering'
	};
	let currentState = STATES.WORKING;
	let stateTime = 0; // Time since entering current state
	let clock;

	// Scene objects
	let scene, camera, renderer;
	let character, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, head, body;
	let officeGroup;
	let chair;

	// Raycasting
	const raycaster = new THREE.Raycaster();
	const mouse = new THREE.Vector2();

	function createCharacter() {
		const charGroup = new THREE.Group();

		// Materials
		const skinMat = new THREE.MeshLambertMaterial({ color: 0xffcc99 });
		const shirtMat = new THREE.MeshLambertMaterial({ color: 0x1e293b }); // Darker blue/gray hoodie
		const shirtDetailMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 }); // Light blue accents
		const pantsMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Very dark pants
		const hairMat = new THREE.MeshLambertMaterial({ color: 0x09090b }); 
		const shoeMat = new THREE.MeshLambertMaterial({ color: 0xef4444 }); // Red sneakers
		const eyeMat = new THREE.MeshLambertMaterial({ color: 0x000000 });
		const glassMat = isMobile 
			? new THREE.MeshLambertMaterial({ color: 0xccccff, transparent: true, opacity: 0.5 })
			: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.5, opacity: 0.8, transparent: true, roughness: 0.1 });

		// Neck
		const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2, 2, isMobile ? 12 : 32), skinMat);
		neck.position.y = 24.5;
		charGroup.add(neck);

		// HEAD
		head = new THREE.Group();
		head.position.y = 29;
		
		const faceMesh = new THREE.Mesh(new THREE.BoxGeometry(8, 8, 8), skinMat);
		head.add(faceMesh);
		
		const hairMesh = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2, 8.5), hairMat);
		hairMesh.position.y = 3.5;
		head.add(hairMesh);

		// Eyes
		const leftEye = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), eyeMat);
		leftEye.position.set(-1.5, 0, 4);
		head.add(leftEye);
		const rightEye = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), eyeMat);
		rightEye.position.set(1.5, 0, 4);
		head.add(rightEye);

		// Glasses
		const glasses = new THREE.Mesh(new THREE.BoxGeometry(7, 2.5, 1), glassMat);
		glasses.position.set(0, 0, 4.2);
		head.add(glasses);
		const glassesFrame = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.2, 1), eyeMat);
		glassesFrame.position.set(0, 1.2, 4.1);
		head.add(glassesFrame);

		// Headphones
		const hpMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
		const hpGlow = new THREE.MeshLambertMaterial({ color: 0x8b5cf6, emissive: 0x6d28d9 });
		const hpBand = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 1.5, isMobile ? 12 : 32, 1, false, 0, Math.PI), hpMat);
		hpBand.rotation.x = Math.PI / 2;
		hpBand.position.set(0, 4, 0);
		head.add(hpBand);
		
		const hpEarL = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.5, isMobile ? 12 : 32), hpMat);
		hpEarL.rotation.z = Math.PI / 2;
		hpEarL.position.set(-4.5, 0, 0);
		head.add(hpEarL);
		const hpEarR = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.5, isMobile ? 12 : 32), hpMat);
		hpEarR.rotation.z = Math.PI / 2;
		hpEarR.position.set(4.5, 0, 0);
		head.add(hpEarR);
		
		// headphone glow
		const hpGlowL = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1.6, isMobile ? 12 : 32), hpGlow);
		hpGlowL.rotation.z = Math.PI / 2;
		hpGlowL.position.set(-4.55, 0, 0);
		head.add(hpGlowL);
		const hpGlowR = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1.6, isMobile ? 12 : 32), hpGlow);
		hpGlowR.rotation.z = Math.PI / 2;
		hpGlowR.position.set(4.55, 0, 0);
		head.add(hpGlowR);

		charGroup.add(head);

		// TORSO
		body = new THREE.Group();
		body.position.y = 18;
		const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(8, 12, 5), shirtMat);
		body.add(torsoMesh);
		
		// Hoodie pocket
		const pocket = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 1), shirtMat);
		pocket.position.set(0, -3, 2.5);
		body.add(pocket);
		
		// Hoodie strings
		const stringGeo = new THREE.CylinderGeometry(0.2, 0.2, 4, 16);
		const stringL = new THREE.Mesh(stringGeo, shirtDetailMat);
		stringL.position.set(-1.5, 3, 2.6);
		stringL.rotation.z = -0.1;
		body.add(stringL);
		const stringR = new THREE.Mesh(stringGeo, shirtDetailMat);
		stringR.position.set(1.5, 3, 2.6);
		stringR.rotation.z = 0.1;
		body.add(stringR);

		charGroup.add(body);

		// ARMS
		const armGeo = new THREE.CylinderGeometry(1.8, 1.5, 10, isMobile ? 12 : 32);
		leftArmPivot = new THREE.Group();
		leftArmPivot.position.set(-5.5, 23, 0);
		const leftArm = new THREE.Mesh(armGeo, shirtMat);
		leftArm.position.y = -5;
		leftArmPivot.add(leftArm);
		const leftHand = new THREE.Mesh(new THREE.SphereGeometry(1.8, isMobile ? 12 : 32, isMobile ? 12 : 32), skinMat);
		leftHand.position.y = -10.5;
		leftArmPivot.add(leftHand);
		charGroup.add(leftArmPivot);

		rightArmPivot = new THREE.Group();
		rightArmPivot.position.set(5.5, 23, 0);
		const rightArm = new THREE.Mesh(armGeo, shirtMat);
		rightArm.position.y = -5;
		rightArmPivot.add(rightArm);
		const rightHand = new THREE.Mesh(new THREE.SphereGeometry(1.8, isMobile ? 12 : 32, isMobile ? 12 : 32), skinMat);
		rightHand.position.y = -10.5;
		rightArmPivot.add(rightHand);
		charGroup.add(rightArmPivot);

		// LEGS
		const legGeo = new THREE.CylinderGeometry(2, 1.8, 11, isMobile ? 12 : 32);
		leftLegPivot = new THREE.Group();
		leftLegPivot.position.set(-2, 12, 0);
		const leftLeg = new THREE.Mesh(legGeo, pantsMat);
		leftLeg.position.y = -5.5;
		leftLegPivot.add(leftLeg);
		const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 5.5), shoeMat);
		leftShoe.position.y = -11.5;
		leftShoe.position.z = 0.5;
		leftLegPivot.add(leftShoe);
		// Shoe detail (sole)
		const leftSole = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.5, 5.7), new THREE.MeshLambertMaterial({color: 0xffffff}));
		leftSole.position.y = -12.5;
		leftSole.position.z = 0.5;
		leftLegPivot.add(leftSole);
		charGroup.add(leftLegPivot);

		rightLegPivot = new THREE.Group();
		rightLegPivot.position.set(2, 12, 0);
		const rightLeg = new THREE.Mesh(legGeo, pantsMat);
		rightLeg.position.y = -5.5;
		rightLegPivot.add(rightLeg);
		const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 5.5), shoeMat);
		rightShoe.position.y = -11.5;
		rightShoe.position.z = 0.5;
		rightLegPivot.add(rightShoe);
		// Shoe detail (sole)
		const rightSole = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.5, 5.7), new THREE.MeshLambertMaterial({color: 0xffffff}));
		rightSole.position.y = -12.5;
		rightSole.position.z = 0.5;
		rightLegPivot.add(rightSole);
		charGroup.add(rightLegPivot);

		return charGroup;
	}

	function createOfficeScene() {
		const office = new THREE.Group();
		const glassMat = isMobile 
			? new THREE.MeshLambertMaterial({ color: 0xccccff, transparent: true, opacity: 0.5 })
			: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.5, opacity: 0.8, transparent: true, roughness: 0.1 });

		// Desk surface (Modern dark wood/carbon)
		const deskMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
		const deskSurface = new THREE.Mesh(new THREE.BoxGeometry(38, 1.5, 20), deskMat);
		deskSurface.position.set(0, 15, 8);
		office.add(deskSurface);
		
		// LED Strip under desk
		const ledMat = new THREE.MeshLambertMaterial({ color: 0x00f3ff, emissive: 0x0077aa });
		const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 0.5), ledMat);
		ledStrip.position.set(0, 14.1, 17.5);
		office.add(ledStrip);

		// Desk legs (Cylindrical metal standing desk legs)
		const legGeo = new THREE.CylinderGeometry(1.5, 1.5, 15, isMobile ? 8 : 32);
		const legMat = isMobile
			? new THREE.MeshLambertMaterial({ color: 0x222222 })
			: new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.2 });
		const leftLeg = new THREE.Mesh(legGeo, legMat);
		leftLeg.position.set(-16, 7.5, 8);
		office.add(leftLeg);
		const rightLeg = new THREE.Mesh(legGeo, legMat);
		rightLeg.position.set(16, 7.5, 8);
		office.add(rightLeg);
		const legFootL = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 16), legMat);
		legFootL.position.set(-16, 0.75, 8);
		office.add(legFootL);
		const legFootR = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 16), legMat);
		legFootR.position.set(16, 0.75, 8);
		office.add(legFootR);

		// Dual Monitors (Curved or more realistic)
		const monitorMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
		const screenMat = new THREE.MeshLambertMaterial({ color: 0x0a192f, emissive: 0x020c1b });
		const codeMat = new THREE.MeshLambertMaterial({ color: 0x00ff00, emissive: 0x005500 });
		const pinkCodeMat = new THREE.MeshLambertMaterial({ color: 0xff00ff, emissive: 0x550055 });

		const monWidth = 15;
		const monHeight = 9;
		
		// Left Monitor (IDE)
		const monL = new THREE.Group();
		monL.position.set(-7.5, 22, 13);
		monL.rotation.y = Math.PI / 7;
		
		const mBodyL = new THREE.Mesh(new THREE.BoxGeometry(monWidth, monHeight, 0.8), monitorMat);
		monL.add(mBodyL);
		const mScreenL = new THREE.Mesh(new THREE.BoxGeometry(monWidth - 0.4, monHeight - 0.4, 0.2), screenMat);
		mScreenL.position.z = 0.41;
		monL.add(mScreenL);
		// Fake code lines
		for(let i=0; i<8; i++) {
			const w = 4 + Math.random() * 8;
			const line = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, 0.1), codeMat);
			line.position.set(-monWidth/2 + w/2 + 1, monHeight/2 - 1.2 - i*0.9, 0.52);
			monL.add(line);
		}
		
		const mStandL = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 6, 16), monitorMat);
		mStandL.position.set(0, -4, 0.5);
		monL.add(mStandL);

		// Webcam
		const camGroup = new THREE.Group();
		camGroup.position.set(0, 4.8, 0.5);
		const camBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 1), monitorMat);
		camGroup.add(camBase);
		const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), new THREE.MeshLambertMaterial({color: 0x000000}));
		camLens.rotation.x = Math.PI / 2;
		camLens.position.set(0, 0, 0.5);
		camGroup.add(camLens);
		const camLight = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), new THREE.MeshLambertMaterial({color: 0xff0000, emissive: 0xff0000}));
		camLight.position.set(0.5, 0, 0.61);
		camGroup.add(camLight);
		monL.add(camGroup);

		office.add(monL);

		// Right Monitor (Browser/App)
		const monR = new THREE.Group();
		monR.position.set(7.5, 22, 13);
		monR.rotation.y = -Math.PI / 7;
		
		const mBodyR = new THREE.Mesh(new THREE.BoxGeometry(monWidth, monHeight, 0.8), monitorMat);
		monR.add(mBodyR);
		const mScreenR = new THREE.Mesh(new THREE.BoxGeometry(monWidth - 0.4, monHeight - 0.4, 0.2), screenMat);
		mScreenR.position.z = 0.41;
		monR.add(mScreenR);
		// Fake window
		const mWin = new THREE.Mesh(new THREE.BoxGeometry(11, 7, 0.1), pinkCodeMat);
		mWin.position.set(0, -0.5, 0.52);
		monR.add(mWin);
		const mStandR = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 6, 16), monitorMat);
		mStandR.position.set(0, -4, 0.5);
		monR.add(mStandR);
		office.add(monR);
		
		// Dual Monitor Base (Metal round base)
		const standBase = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.5, isMobile ? 8 : 32), monitorMat);
		standBase.position.set(0, 16, 14);
		office.add(standBase);

		// Large Mousepad
		const padMat = new THREE.MeshLambertMaterial({ color: 0x050505 });
		const mousepad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.1, 9), padMat);
		mousepad.position.set(0, 15.8, 8);
		office.add(mousepad);

		// RGB Mechanical Keyboard
		const kbMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
		const keyboard = new THREE.Group();
		keyboard.position.set(-2, 16, 8);
		
		const kbBase = new THREE.Mesh(new THREE.BoxGeometry(11, 0.4, 4.5), kbMat);
		keyboard.add(kbBase);
		
		// RGB Keys (skip individual keys on mobile — use a flat glow surface instead)
		if (!isMobile) {
			const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xff00ff, 0x00ffff, 0xffff00];
			for(let r=0; r<4; r++) {
				for(let c=0; c<9; c++) {
					const keyMat = new THREE.MeshLambertMaterial({ color: colors[(r+c)%colors.length], emissive: colors[(r+c)%colors.length], emissiveIntensity: 0.8 });
					const key = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.8), keyMat);
					key.position.set(-4.5 + c * 1.1, 0.25, -1.5 + r * 1.1);
					keyboard.add(key);
				}
			}
		} else {
			// Simplified RGB keyboard surface for mobile
			const kbGlowMat = new THREE.MeshLambertMaterial({ color: 0x00ffff, emissive: 0x005555 });
			const kbGlow = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 3.8), kbGlowMat);
			kbGlow.position.set(0, 0.25, 0);
			keyboard.add(kbGlow);
		}
		office.add(keyboard);

		// RGB Mouse
		const mouseMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
		const mouseMesh = new THREE.Group();
		mouseMesh.position.set(7, 16.1, 8);
		const mBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 3.5), mouseMat);
		mouseMesh.add(mBody);
		const mGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 1.5), new THREE.MeshLambertMaterial({color: 0x00f3ff, emissive: 0x00f3ff}));
		mGlow.position.set(0, 0.4, 0.5);
		mouseMesh.add(mGlow);
		// Scroll wheel
		const scrollWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), new THREE.MeshLambertMaterial({color: 0x333333}));
		scrollWheel.rotation.z = Math.PI / 2;
		scrollWheel.position.set(0, 0.5, -1);
		mouseMesh.add(scrollWheel);

		office.add(mouseMesh);

		// Smartphone
		const phoneMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
		const phoneScreenMat = new THREE.MeshLambertMaterial({ color: 0x00f3ff, emissive: 0x0033aa });
		const phone = new THREE.Group();
		phone.position.set(10, 15.8, 12);
		phone.rotation.y = Math.PI / 6;
		const pBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 4.5), phoneMat);
		phone.add(pBody);
		const pScreen = new THREE.Mesh(new THREE.BoxGeometry(2, 0.21, 4.3), phoneScreenMat);
		phone.add(pScreen);
		office.add(phone);

		// PC Tower (Glass side)
		const pcGroup = new THREE.Group();
		pcGroup.position.set(-13, 22, 14); // On the desk
		
		const pcMat = new THREE.MeshLambertMaterial({ color: 0x0f0f0f });
		const pcCase = new THREE.Mesh(new THREE.BoxGeometry(6, 12, 10), pcMat);
		pcGroup.add(pcCase);
		
		// PC Glass panel & internals
		const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 11, 9), glassMat);
		glassPanel.position.set(3.05, 0, 0);
		pcGroup.add(glassPanel);
		
		const pcGpu = new THREE.Mesh(new THREE.BoxGeometry(4, 1.5, 6), new THREE.MeshLambertMaterial({color: 0x222222}));
		pcGpu.position.set(0.5, -2, 0);
		pcGroup.add(pcGpu);
		
		// RGB fans inside
		const fanMat = new THREE.MeshLambertMaterial({ color: 0xff0055, emissive: 0xff0055 });
		const fan1 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16), fanMat);
		fan1.rotation.z = Math.PI / 2;
		fan1.position.set(2, 3, 4.5);
		pcGroup.add(fan1);
		const fan2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 16), fanMat);
		fan2.rotation.z = Math.PI / 2;
		fan2.position.set(2, -1, 4.5);
		pcGroup.add(fan2);

		office.add(pcGroup);

		// Modern Coffee mug
		const mugMat = new THREE.MeshLambertMaterial({ color: 0xffffff }); 
		const coffeeMat = new THREE.MeshLambertMaterial({ color: 0x3d2314 });
		const mugGroup = new THREE.Group();
		mugGroup.position.set(13, 17, 9);
		const mug = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.5, isMobile ? 8 : 32), mugMat);
		mugGroup.add(mug);
		const coffee = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.51, isMobile ? 8 : 32), coffeeMat);
		mugGroup.add(coffee);
		const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.2, isMobile ? 6 : 16, isMobile ? 8 : 32), mugMat);
		mugHandle.position.set(1.2, 0, 0);
		mugGroup.add(mugHandle);
		office.add(mugGroup);

		// Little potted plant
		const plantGroup = new THREE.Group();
		plantGroup.position.set(14, 17, 14);
		const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.2, 2.5, isMobile ? 8 : 32), new THREE.MeshLambertMaterial({color: 0xdddddd}));
		plantGroup.add(pot);
		const dirt = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.6, isMobile ? 8 : 32), new THREE.MeshLambertMaterial({color: 0x3d2314}));
		plantGroup.add(dirt);
		const leafMat = new THREE.MeshLambertMaterial({color: 0x22c55e});
		const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 16), leafMat);
		leaf1.position.set(0, 2.2, 0);
		plantGroup.add(leaf1);
		const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), leafMat);
		leaf2.position.set(0.8, 1.8, 0.5);
		plantGroup.add(leaf2);
		const leaf3 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), leafMat);
		leaf3.position.set(-0.8, 1.8, -0.5);
		plantGroup.add(leaf3);
		office.add(plantGroup);

		// Gaming Chair
		chair = new THREE.Group();
		const chairMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
		const chairAccent = new THREE.MeshLambertMaterial({ color: 0x00f3ff });
		
		const seat = new THREE.Mesh(new THREE.BoxGeometry(10, 2, 10), chairMat);
		seat.position.set(0, 10, 0);
		chair.add(seat);
		const seatAccent = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.5, 10.2), chairAccent);
		seatAccent.position.set(0, 10, 0);
		chair.add(seatAccent);
		
		const backrest = new THREE.Mesh(new THREE.BoxGeometry(9, 14, 2), chairMat);
		backrest.position.set(0, 18, -4);
		chair.add(backrest);
		const backAccent = new THREE.Mesh(new THREE.BoxGeometry(9.2, 10, 2.2), chairAccent);
		backAccent.position.set(0, 18, -4);
		chair.add(backAccent);
		
		const headrest = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 6, isMobile ? 8 : 32), chairMat);
		headrest.rotation.z = Math.PI / 2;
		headrest.position.set(0, 26, -4);
		chair.add(headrest);

		// Arm rests
		const armrestL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6, 6), chairMat);
		armrestL.position.set(-5.5, 14, 0);
		chair.add(armrestL);
		const armrestR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6, 6), chairMat);
		armrestR.position.set(5.5, 14, 0);
		chair.add(armrestR);
		
		// Gas lift cylinder
		const chairLift = new THREE.Mesh(
			new THREE.CylinderGeometry(0.8, 0.8, 8, isMobile ? 8 : 32),
			isMobile
				? new THREE.MeshLambertMaterial({ color: 0x111111 })
				: new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 })
		);
		chairLift.position.set(0, 5, 0);
		chair.add(chairLift);
		
		// Base cross (5 star base)
		for(let i=0; i<5; i++) {
			const legGroup = new THREE.Group();
			legGroup.rotation.y = (Math.PI * 2 / 5) * i;
			
			const leg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 10), new THREE.MeshLambertMaterial({color: 0x222222}));
			leg.position.set(0, 0.8, 5);
			legGroup.add(leg);
			
			// Caster wheel
			const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1, isMobile ? 8 : 32), new THREE.MeshLambertMaterial({color: 0x050505}));
			wheel.rotation.z = Math.PI / 2;
			wheel.position.set(0, 0.4, 9);
			legGroup.add(wheel);
			
			chair.add(legGroup);
		}

		chair.position.set(0, 0, -5); 
		office.add(chair);

		return office;
	}

	function resetWorkingPose() {
		// Sitting position
		character.position.set(0, 4.5, -4); // Sit on chair
		character.rotation.set(0, 0, 0);
		
		// Legs bent for sitting
		leftLegPivot.rotation.set(-Math.PI / 2.2, 0, 0);
		rightLegPivot.rotation.set(-Math.PI / 2.2, 0, 0);
		
		// Arms typing
		leftArmPivot.rotation.set(-Math.PI / 2.5, 0, 0.2);
		rightArmPivot.rotation.set(-Math.PI / 2.5, 0, -0.2);
	}

	function triggerPush() {
		if (currentState === STATES.PUSHED || currentState === STATES.RECOVERING) return;
		
		currentState = STATES.PUSHED;
		stateTime = 0;
		dispatch('push'); // Notify parent to show speech bubble
	}

	onMount(() => {
		if (!container) return;

		// Mobile detection
		isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;

		// Scene Setup
		scene = new THREE.Scene();
		scene.background = new THREE.Color(0x08080c); // match sec-bg-color
		scene.fog = new THREE.FogExp2(0x08080c, 0.005);

		// Camera Setup
		camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 1000);
		if (isMobile) {
			// Pull camera back further so scene appears smaller on mobile and doesn't overflow
			camera.position.set(80, 70, 95);
			camera.lookAt(0, 25, 0);
		} else {
			camera.position.set(45, 40, 55);
			camera.lookAt(0, 30, 0);
		}

		// Renderer Setup
		try {
			renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }); // false for blocky look
		} catch {
			dispatch('unavailable'); // No 3D in this browser
			return;
		}
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2));
		renderer.setSize(container.clientWidth, container.clientHeight);
		renderer.shadowMap.enabled = !isMobile;
		container.appendChild(renderer.domElement);

		// Lights
		const ambientLight = new THREE.AmbientLight(0xffffff, 1.2); // Increased for better visibility
		scene.add(ambientLight);

		const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
		dirLight.position.set(20, 50, 20);
		dirLight.castShadow = true;
		// Improve shadows
		dirLight.shadow.mapSize.width = 512;
		dirLight.shadow.mapSize.height = 512;
		dirLight.shadow.camera.near = 0.5;
		dirLight.shadow.camera.far = 100;
		dirLight.shadow.camera.left = -30;
		dirLight.shadow.camera.right = 30;
		dirLight.shadow.camera.top = 30;
		dirLight.shadow.camera.bottom = -30;
		scene.add(dirLight);

		// Monitor glow (cyan/blue)
		const pointLight1 = new THREE.PointLight(0x00f3ff, 2, 60);
		pointLight1.position.set(-5, 20, 5);
		scene.add(pointLight1);
		
		// PC tower glow (pink/red)
		const pointLight2 = new THREE.PointLight(0xff0055, 1.5, 40);
		pointLight2.position.set(-15, 15, 18);
		scene.add(pointLight2);

		// Build Scene
		character = createCharacter();
		scene.add(character);
		
		officeGroup = createOfficeScene();
		scene.add(officeGroup);

		resetWorkingPose();

		clock = new THREE.Clock();

		// Interaction Setup
		const onMouseClick = (event) => {
			const rect = renderer.domElement.getBoundingClientRect();
			mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
			
			raycaster.setFromCamera(mouse, camera);
			
			// Check if we clicked the character
			const intersects = raycaster.intersectObject(character, true);
			
			if (intersects.length > 0) {
				triggerPush();
			}
		};
		renderer.domElement.addEventListener('click', onMouseClick);
		
		// Make cursor pointer when hovering character (throttled, skip on mobile)
		const onMouseMove = (event) => {
			const rect = renderer.domElement.getBoundingClientRect();
			mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
			mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
			
			// Optional subtle camera parallax based on mouse
			const baseCamX = isMobile ? 80 : 45;
			const baseCamY = isMobile ? 70 : 40;
			const lookAtY = isMobile ? 25 : 30;
			camera.position.x += (baseCamX + mouse.x * 5 - camera.position.x) * 0.05;
			camera.position.y += (baseCamY + mouse.y * 5 - camera.position.y) * 0.05;
			camera.lookAt(0, lookAtY, 0);

			raycaster.setFromCamera(mouse, camera);
			const intersects = raycaster.intersectObject(character, true);
			if (intersects.length > 0) {
				renderer.domElement.style.cursor = 'pointer';
			} else {
				renderer.domElement.style.cursor = 'default';
			}
		};
		let throttledMouseMove;
		if (!isMobile) {
			let lastMoveTime = 0;
			throttledMouseMove = (event) => {
				const now = performance.now();
				if (now - lastMoveTime < 50) return; // 20fps max for hover
				lastMoveTime = now;
				onMouseMove(event);
			};
			document.addEventListener('mousemove', throttledMouseMove);
		}

		// Intersection Observer for pausing
		let isVisible = true;
		let animating = true;
		observer = new IntersectionObserver(([entry]) => {
			isVisible = entry.isIntersecting;
			if (isVisible && !animating) {
				animating = true;
				clock.start();
				animate();
			}
		}, { threshold: 0.1 });
		observer.observe(container);

		// Animation Loop
		const animate = () => {
			if (!isVisible) {
				animating = false;
				return;
			}
			reqFrame = requestAnimationFrame(animate);
			
			const delta = clock.getDelta();
			const time = clock.getElapsedTime();
			stateTime += delta;

			// State Machine
			if (currentState === STATES.WORKING) {
				// Typing animation
				leftArmPivot.rotation.x = -Math.PI / 2.5 + Math.sin(time * 15) * 0.05;
				rightArmPivot.rotation.x = -Math.PI / 2.5 + Math.cos(time * 15) * 0.05;
				
				// Subtle head bob
				head.rotation.x = Math.sin(time * 2) * 0.05;
				head.rotation.y = Math.sin(time * 0.5) * 0.05;
				
			} else if (currentState === STATES.PUSHED) {
				// Pushed back drastically
				if (stateTime < 0.5) {
					// Slide back
					const t = stateTime / 0.5;
					character.position.z = -4 - (t * 15);
					chair.position.z = -5 - (t * 15);
					
					// Arms flailing up
					leftArmPivot.rotation.x = -Math.PI / 2 + t * Math.PI;
					rightArmPivot.rotation.x = -Math.PI / 2 + t * Math.PI;
					
					// Body tilts back
					character.rotation.x = -t * 0.5;
					chair.rotation.x = -t * 0.3; // chair tilts slightly
				}
				
				// Stay pushed for 3 seconds
				if (stateTime > 3.5) {
					currentState = STATES.RECOVERING;
					stateTime = 0;
					
					// Reset chair
					chair.position.z = -5;
					chair.rotation.x = 0;
					
					// Stand up for recovery
					leftLegPivot.rotation.x = 0;
					rightLegPivot.rotation.x = 0;
					character.rotation.x = 0;
					character.position.y = 12; // standing height
				}
			} else if (currentState === STATES.RECOVERING) {
				// Walking back to desk
				const duration = 1.5;
				if (stateTime < duration) {
					const t = stateTime / duration;
					
					// Move forward
					character.position.z = -19 + (t * 15);
					
					// Walk cycle
					const walkSpeed = 15;
					leftArmPivot.rotation.x = Math.sin(stateTime * walkSpeed) * 0.5;
					rightArmPivot.rotation.x = -Math.sin(stateTime * walkSpeed) * 0.5;
					leftLegPivot.rotation.x = -Math.sin(stateTime * walkSpeed) * 0.5;
					rightLegPivot.rotation.x = Math.sin(stateTime * walkSpeed) * 0.5;
					
					// Bobbing
					character.position.y = 12 + Math.abs(Math.sin(stateTime * walkSpeed)) * 1.5;
				} else {
					currentState = STATES.WORKING;
					stateTime = 0;
					resetWorkingPose();
				}
			}

			renderer.render(scene, camera);
		};

		animate();

		// Handle Resize (debounced)
		const onWindowResize = () => {
			if (!container) return;
			
			// Adjust camera position dynamically if resizing between mobile/desktop widths
			const isSmallScreen = container.clientWidth < 768;
			if (isSmallScreen) {
				camera.position.set(80, 70, 95);
				camera.lookAt(0, 25, 0);
			} else {
				camera.position.set(45, 40, 55);
				camera.lookAt(0, 30, 0);
			}

			camera.aspect = container.clientWidth / container.clientHeight;
			camera.updateProjectionMatrix();
			renderer.setSize(container.clientWidth, container.clientHeight);
		};
		let resizeTimeout;
		const debouncedResize = () => {
			clearTimeout(resizeTimeout);
			resizeTimeout = setTimeout(onWindowResize, 150);
		};
		window.addEventListener('resize', debouncedResize);

		// Cleanup
		return () => {
			cancelAnimationFrame(reqFrame);
			clearTimeout(resizeTimeout);
			if (observer) observer.disconnect();
			if (throttledMouseMove) document.removeEventListener('mousemove', throttledMouseMove);
			window.removeEventListener('resize', debouncedResize);
			if (renderer && renderer.domElement) {
				renderer.domElement.removeEventListener('click', onMouseClick);
				if (container) container.removeChild(renderer.domElement);
			}
			
			// Dispose all Three.js objects
			scene.traverse((obj) => {
				if (obj.isMesh) {
					obj.geometry.dispose();
					if (Array.isArray(obj.material)) {
						obj.material.forEach(m => m.dispose());
					} else {
						obj.material.dispose();
					}
				}
			});
			renderer.dispose();
		};
	});
</script>

<div class="voxel-container" bind:this={container}></div>

<style>
	.voxel-container {
		width: 100%;
		height: 100%;
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: #08080c;
	}
	
	.voxel-container::after {
		content: "";
		position: absolute;
		inset: 0;
		background: radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.2) 100%);
		pointer-events: none; /* Let clicks pass through to canvas */
	}
</style>
