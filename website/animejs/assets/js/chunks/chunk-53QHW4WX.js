import{g as De}from"./chunk-XEKHQRQF.js";import{a as ue}from"./chunk-K36D3KJ7.js";import{$ as ce,$a as Be,Aa as Me,Ca as Ae,Da as $,Ea as Ee,F as ge,Fa as ze,G as Q,Ga as fe,Ha as Le,Ia as Ue,K as R,M as ye,N as m,O as j,P as K,Q as O,S as xe,T as G,V as Se,W as re,X as ae,Z as S,_ as le,aa as q,cb as _,d as J,db as Y,fb as Ce,ga as W,jb as Z,kb as X,ma as de,ua as T,ya as be,za as _e}from"./chunk-73OUSZCW.js";var Pe=new m,$e=new ye,Oe=new m,We=class extends xe{constructor(e=document.createElement("div")){super(),this.isCSS3DObject=!0,this.element=e,this.element.style.position="absolute",this.element.style.pointerEvents="auto",this.element.style.userSelect="none",this.element.setAttribute("draggable",!1),this.addEventListener("removed",function(){this.traverse(function(n){n.element instanceof n.element.ownerDocument.defaultView.Element&&n.element.parentNode!==null&&n.element.remove()})})}copy(e,n){return super.copy(e,n),this.element=e.element.cloneNode(!0),this}};var E=new O,Ye=new O,Te=class{constructor(e={}){let n=this,i,t,a,d,c={camera:{style:""},objects:new WeakMap},u=e.element!==void 0?e.element:document.createElement("div");u.style.overflow="hidden",this.domElement=u;let f=document.createElement("div");f.style.transformOrigin="0 0",f.style.pointerEvents="none",u.appendChild(f);let p=document.createElement("div");p.style.transformStyle="preserve-3d",f.appendChild(p),this.getSize=function(){return{width:i,height:t}},this.render=function(l,o){let b=o.projectionMatrix.elements[5]*d;o.view&&o.view.enabled?(f.style.transform=`translate( ${-o.view.offsetX*(i/o.view.width)}px, ${-o.view.offsetY*(t/o.view.height)}px )`,f.style.transform+=`scale( ${o.view.fullWidth/o.view.width}, ${o.view.fullHeight/o.view.height} )`):f.style.transform="",l.matrixWorldAutoUpdate===!0&&l.updateMatrixWorld(),o.parent===null&&o.matrixWorldAutoUpdate===!0&&o.updateMatrixWorld();let A,w;o.isOrthographicCamera&&(A=-(o.right+o.left)/2,w=(o.top+o.bottom)/2);let C=o.view&&o.view.enabled?o.view.height/o.view.fullHeight:1,P=o.isOrthographicCamera?`scale( ${C} )scale(`+b+")translate("+r(A)+"px,"+r(w)+"px)"+x(o.matrixWorldInverse):`scale( ${C} )translateZ(`+b+"px)"+x(o.matrixWorldInverse),k=(o.isPerspectiveCamera?"perspective("+b+"px) ":"")+P+"translate("+a+"px,"+d+"px)";c.camera.style!==k&&(p.style.transform=k,c.camera.style=k),B(l,l,o,P)},this.setSize=function(l,o){i=l,t=o,a=i/2,d=t/2,u.style.width=l+"px",u.style.height=o+"px",f.style.width=l+"px",f.style.height=o+"px",p.style.width=l+"px",p.style.height=o+"px"};function r(l){return Math.abs(l)<1e-10?0:l}function x(l){let o=l.elements;return"matrix3d("+r(o[0])+","+r(-o[1])+","+r(o[2])+","+r(o[3])+","+r(o[4])+","+r(-o[5])+","+r(o[6])+","+r(o[7])+","+r(o[8])+","+r(-o[9])+","+r(o[10])+","+r(o[11])+","+r(o[12])+","+r(-o[13])+","+r(o[14])+","+r(o[15])+")"}function h(l){let o=l.elements;return"translate(-50%,-50%)"+("matrix3d("+r(o[0])+","+r(o[1])+","+r(o[2])+","+r(o[3])+","+r(-o[4])+","+r(-o[5])+","+r(-o[6])+","+r(-o[7])+","+r(o[8])+","+r(o[9])+","+r(o[10])+","+r(o[11])+","+r(o[12])+","+r(o[13])+","+r(o[14])+","+r(o[15])+")")}function M(l){l.isCSS3DObject&&(l.element.style.display="none");for(let o=0,b=l.children.length;o<b;o++)M(l.children[o])}function B(l,o,b,A){if(l.visible===!1){M(l);return}if(l.isCSS3DObject){let w=l.layers.test(b.layers)===!0,C=l.element;if(C.style.display=w===!0?"":"none",w===!0){l.onBeforeRender(n,o,b);let P;l.isCSS3DSprite?(E.copy(b.matrixWorldInverse),E.transpose(),l.rotation2D!==0&&E.multiply(Ye.makeRotationZ(l.rotation2D)),l.matrixWorld.decompose(Pe,$e,Oe),E.setPosition(Pe),E.scale(Oe),E.elements[3]=0,E.elements[7]=0,E.elements[11]=0,E.elements[15]=1,P=h(E)):P=h(l.matrixWorld);let se=c.objects.get(l);if(se===void 0||se.style!==P){C.style.transform=P;let k={style:P};c.objects.set(l,k)}C.parentNode!==p&&p.appendChild(C),l.onAfterRender(n,o,b)}}for(let w=0,C=l.children.length;w<C;w++)B(l.children[w],o,b,A)}}};var Ge=1,rt=s=>s.traverse(e=>e.layers.set(Ge)),Ie=class extends De{constructor(e,n,i=[]){super("NormalPass",e,n),this.needsSwap=!1,this.outlineMaterials=i}render(e,n){let{scene:i,camera:t,outlineMaterials:a}=this,d=i.background,c=t.layers.mask;if(i.background=null,e.setRenderTarget(n),e.clearDepth(),a.length){for(let u of a)u.colorWrite=!1;e.render(i,t);for(let u of a)u.colorWrite=!0}t.layers.set(Ge),e.render(i,t),t.layers.mask=c,i.background=d}};var He=new j,ee=new m,F=class extends Be{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new ae(e,3)),this.setAttribute("uv",new ae(n,2))}applyMatrix4(e){let n=this.attributes.instanceStart,i=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(e),i.applyMatrix4(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let i=new Y(n,6,1);return this.setAttribute("instanceStart",new W(i,3,0)),this.setAttribute("instanceEnd",new W(i,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let i=new Y(n,6,1);return this.setAttribute("instanceColorStart",new W(i,3,0)),this.setAttribute("instanceColorEnd",new W(i,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Le(e.geometry)),this}fromLineSegments(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new j);let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;e!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(e),He.setFromBufferAttribute(n),this.boundingBox.union(He))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new K),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(e!==void 0&&n!==void 0){let i=this.boundingSphere.center;this.boundingBox.getCenter(i);let t=0;for(let a=0,d=e.count;a<d;a++)ee.fromBufferAttribute(e,a),t=Math.max(t,i.distanceToSquared(ee)),ee.fromBufferAttribute(n,a),t=Math.max(t,i.distanceToSquared(ee));this.boundingSphere.radius=Math.sqrt(t),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}};Z.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Q(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};X.line={uniforms:ce.merge([Z.common,Z.fog,Z.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			float alpha = opacity;

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var I=class extends q{constructor(e){super({type:"LineMaterial",uniforms:ce.clone(X.line.uniforms),vertexShader:X.line.vertexShader,fragmentShader:X.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var pe=new R,Re=new m,Fe=new m,v=new R,g=new R,z=new R,he=new m,me=new O,y=new Ce,Ne=new m,te=new j,ne=new K,L=new R,U,H;function Ve(s,e,n){return L.set(0,0,-e,1).applyMatrix4(s.projectionMatrix),L.multiplyScalar(1/L.w),L.x=H/n.width,L.y=H/n.height,L.applyMatrix4(s.projectionMatrixInverse),L.multiplyScalar(1/L.w),Math.abs(Math.max(L.x,L.y))}function Ze(s,e){let n=s.matrixWorld,i=s.geometry,t=i.attributes.instanceStart,a=i.attributes.instanceEnd,d=Math.min(i.instanceCount,t.count);for(let c=0,u=d;c<u;c++){y.start.fromBufferAttribute(t,c),y.end.fromBufferAttribute(a,c),y.applyMatrix4(n);let f=new m,p=new m;U.distanceSqToSegment(y.start,y.end,p,f),p.distanceTo(f)<H*.5&&e.push({point:p,pointOnLine:f,distance:U.origin.distanceTo(p),object:s,face:null,faceIndex:c,uv:null,uv1:null})}}function Xe(s,e,n){let i=e.projectionMatrix,a=s.material.resolution,d=s.matrixWorld,c=s.geometry,u=c.attributes.instanceStart,f=c.attributes.instanceEnd,p=Math.min(c.instanceCount,u.count),r=-e.near;U.at(1,z),z.w=1,z.applyMatrix4(e.matrixWorldInverse),z.applyMatrix4(i),z.multiplyScalar(1/z.w),z.x*=a.x/2,z.y*=a.y/2,z.z=0,he.copy(z),me.multiplyMatrices(e.matrixWorldInverse,d);for(let x=0,h=p;x<h;x++){if(v.fromBufferAttribute(u,x),g.fromBufferAttribute(f,x),v.w=1,g.w=1,v.applyMatrix4(me),g.applyMatrix4(me),v.z>r&&g.z>r)continue;if(v.z>r){let A=v.z-g.z,w=(v.z-r)/A;v.lerp(g,w)}else if(g.z>r){let A=g.z-v.z,w=(g.z-r)/A;g.lerp(v,w)}v.applyMatrix4(i),g.applyMatrix4(i),v.multiplyScalar(1/v.w),g.multiplyScalar(1/g.w),v.x*=a.x/2,v.y*=a.y/2,g.x*=a.x/2,g.y*=a.y/2,y.start.copy(v),y.start.z=0,y.end.copy(g),y.end.z=0;let B=y.closestPointToPointParameter(he,!0);y.at(B,Ne);let l=ge.lerp(v.z,g.z,B),o=l>=-1&&l<=1,b=he.distanceTo(Ne)<H*.5;if(o&&b){y.start.fromBufferAttribute(u,x),y.end.fromBufferAttribute(f,x),y.start.applyMatrix4(d),y.end.applyMatrix4(d);let A=new m,w=new m;U.distanceSqToSegment(y.start,y.end,w,A),n.push({point:w,pointOnLine:A,distance:U.origin.distanceTo(w),object:s,face:null,faceIndex:x,uv:null,uv1:null})}}}var ie=class extends S{constructor(e=new F,n=new I({color:Math.random()*16777215})){super(e,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,n=e.attributes.instanceStart,i=e.attributes.instanceEnd,t=new Float32Array(2*n.count);for(let d=0,c=0,u=n.count;d<u;d++,c+=2)Re.fromBufferAttribute(n,d),Fe.fromBufferAttribute(i,d),t[c]=c===0?0:t[c-1],t[c+1]=t[c]+Re.distanceTo(Fe);let a=new Y(t,2,1);return e.setAttribute("instanceDistanceStart",new W(a,1,0)),e.setAttribute("instanceDistanceEnd",new W(a,1,1)),this}raycast(e,n){let i=this.material.worldUnits,t=e.camera;t===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');let a=e.params.Line2!==void 0&&e.params.Line2.threshold||0;U=e.ray;let d=this.matrixWorld,c=this.geometry,u=this.material;H=u.linewidth+a,c.boundingSphere===null&&c.computeBoundingSphere(),ne.copy(c.boundingSphere).applyMatrix4(d);let f;if(i)f=H*.5;else{let r=Math.max(t.near,ne.distanceToPoint(U.origin));f=Ve(t,r,u.resolution)}if(ne.radius+=f,U.intersectsSphere(ne)===!1)return;c.boundingBox===null&&c.computeBoundingBox(),te.copy(c.boundingBox).applyMatrix4(d);let p;if(i)p=H*.5;else{let r=Math.max(t.near,te.distanceToPoint(U.origin));p=Ve(t,r,u.resolution)}te.expandByScalar(p),U.intersectsBox(te)!==!1&&(i?Ze(this,n):Xe(this,t,n))}onBeforeRender(e){let n=this.material.uniforms;n&&n.resolution&&(e.getViewport(pe),this.material.uniforms.resolution.value.set(pe.z,pe.w))}};var N=class extends F{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let n=e.length-3,i=new Float32Array(2*n);for(let t=0;t<n;t+=3)i[2*t]=e[t],i[2*t+1]=e[t+1],i[2*t+2]=e[t+2],i[2*t+3]=e[t+3],i[2*t+4]=e[t+4],i[2*t+5]=e[t+5];return super.setPositions(i),this}setColors(e){let n=e.length-3,i=new Float32Array(2*n);for(let t=0;t<n;t+=3)i[2*t]=e[t],i[2*t+1]=e[t+1],i[2*t+2]=e[t+2],i[2*t+3]=e[t+3],i[2*t+4]=e[t+4],i[2*t+5]=e[t+5];return super.setColors(i),this}setFromPoints(e){let n=e.length-1,i=new Float32Array(6*n);for(let t=0;t<n;t++)i[6*t]=e[t].x,i[6*t+1]=e[t].y,i[6*t+2]=e[t].z||0,i[6*t+3]=e[t+1].x,i[6*t+4]=e[t+1].y,i[6*t+5]=e[t+1].z||0;return super.setPositions(i),this}fromLine(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}};var oe=class extends ie{constructor(e=new N,n=new I({color:Math.random()*16777215})){super(e,n),this.isLine2=!0,this.type="Line2"}};var ve=s=>new Se({color:s,side:J,toneMapped:!1}),D=s=>new Ue({color:s,roughness:.35,metalness:.1}),Je=s=>{let e=new Me;for(let n=0;n<3;n++){let i=Math.PI/2+n*Math.PI*2/3;e[n?"lineTo":"moveTo"](Math.cos(i)*s,Math.sin(i)*s)}return e},Qe=`
  uniform float phase;
  uniform float waveAmplitude;
  uniform float waves;
  float waveAngle(float x) { return x * waves * 6.2832 + phase; }
`,Ke=()=>({phase:new _(0),waveAmplitude:new _(.08),waves:new _(2)}),et=s=>new q({uniforms:{...Ke(),lineWidth:new _(.05),lineColor:new _(new G(s))},side:J,vertexShader:`
    ${Qe}
    uniform float lineWidth;
    void main() {
      float angle = waveAngle(position.x);
      vec2 tangent = normalize(vec2(1., waveAmplitude * waves * 6.2832 * cos(angle)));
      vec2 point = vec2(position.x, waveAmplitude * sin(angle)) + vec2(-tangent.y, tangent.x) * position.y * lineWidth;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 0., 1.);
    }
  `,fragmentShader:`
    uniform vec3 lineColor;
    void main() {
      gl_FragColor = vec4(lineColor, 1.);
      #include <colorspace_fragment>
    }
  `});function zt(s){let e={donut:new fe(.43,.07,24,64),triangle:new Ee(Je(.5)),flatSquiggle:new $(1,1,96,1),cone:new _e(.4,1,32)},n=(i,t)=>new S(e[i],ve(s[t]));return{donuts:[new S(e.donut,D(s.blue)),new S(e.donut,D(s.red))],triangles:[n("triangle","red"),n("triangle","green"),n("triangle","blue"),n("triangle","citrus")],squiggles:["pink","blue","green","red","red","citrus"].map(i=>new S(e.flatSquiggle,et(s[i]))),cones:[new S(e.cone,D(s.citrus)),new S(e.cone,D(s.blue))]}}function Lt(s,e=.035){let n=new S(new fe(.5,e,16,96),D(s)),i=new T().add(n),t=new T().add(i);return{group:new T().add(t),tilt:t,hoopPivot:i,hoop:n}}function Ut(s){let e=new S(new le(1,1,1),D(s));return e.position.y=.5,{group:new T().add(e),cube:e}}function Bt(s){let e=new $(1,.05);return s.map(n=>{let i=new S(e,ve(n));return i.position.x=.5,i})}function Ct(s,e,n){let i=new de(new $(.018,.07).translate(0,.465,0),ve(e),s),t=new O;for(let f=0;f<s;f++)i.setMatrixAt(f,t.makeRotationZ(f/s*Math.PI*2));let a=(f,p,r,x)=>{let h=new S(new le(r,p,.03).translate(0,p/2,0),D(f));return h.position.z=x,h},d=a(n.hour,.28,.05,.02),c=a(n.minute,.4,.035,.055),u=a(n.second,.46,.02,.09);return{group:new T().add(i,d,c,u),hour:d,minute:c,second:u}}var Dt=(s,e)=>new S(new $(1,e,160,32),new q({uniforms:{phase:new _(0),waves:new _(2),twist:new _(1.1),waveAmplitude:new _(.06),cells:new _(new Q(48,10)),lineWidth:new _(2),lineColor:new _(new G(s))},side:J,vertexShader:`
    uniform float phase;
    uniform float waves;
    uniform float twist;
    uniform float waveAmplitude;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      float angle = position.x * waves * 6.2832 + phase;
      float turn = twist * sin(angle);
      vec3 point = vec3(position.x, position.y * cos(turn), position.y * sin(turn) + waveAmplitude * cos(angle));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.);
    }
  `,fragmentShader:`
    uniform vec2 cells;
    uniform float lineWidth;
    uniform vec3 lineColor;
    varying vec2 vUv;
    void main() {
      vec2 grid = vUv * cells;
      vec2 distance = abs(fract(grid - .5) - .5) / fwidth(grid);
      if (min(distance.x, distance.y) > lineWidth * .5) discard;
      gl_FragColor = vec4(lineColor, 1.);
      #include <colorspace_fragment>
    }
  `})),ke=96;function Pt(s,e){let n=new T,i=[],t=[];for(let a=0;a<e;a++){let d=Math.PI*(a+1)/(e+1),c=.5*Math.sin(d),u=.5*Math.cos(d),f=[];for(let B=0;B<=ke;B++){let l=B/ke*Math.PI*2;f.push(Math.cos(l)*c,u,Math.sin(l)*c)}let p=Math.PI*2*c,r=s[Math.floor(a*s.length/e)],x=new I({color:r,linewidth:2,toneMapped:!1,dashed:!0,dashScale:1/p,dashSize:0,gapSize:2,dashOffset:0}),h=new oe(new N().setPositions(f),x);h.computeLineDistances();let M=new T().add(h);n.add(M),i.push(M),t.push(h)}return{group:n,wrappers:i,lines:t,materials:t.map(a=>a.material)}}function Ot(s,e,n=1/0,i=.13,t=16,a=D("#fff")){let d=1/(s-1),c=(s-1)/2,u=[];for(let h=0;h<s;h++)for(let M=0;M<s;M++)Math.hypot(M-c,h-c)<=n&&u.push(M*d-.5,h*d-.5);let f=u.length/2,p=new de(new ze(d*i,t,t*.75),a,f),r=new O,x=new G(e);for(let h=0;h<f;h++)p.setMatrixAt(h,r.makeTranslation(u[h*2],0,u[h*2+1])),p.setColorAt(h,x);return p}var V={front:new G().setHSL(.1,1,.5),back:new G().setHSL(.9,1,.5),walls:new G().setHSL(.35,1,.5)},we=new m,je=new m,qe=new m;function tt(s){let e=s.getAttribute("position"),n=new Float32Array(e.count*3);for(let i=0;i<e.count;i+=3){we.fromBufferAttribute(e,i),je.fromBufferAttribute(e,i+1).sub(we),qe.fromBufferAttribute(e,i+2).sub(we);let t=je.cross(qe).normalize(),a=Math.abs(t.z)>.9?t.z>0?V.front:V.back:V.walls;for(let d=0;d<3;d++)a.toArray(n,(i+d)*3)}s.setAttribute("color",new re(n,3))}function Wt(s){let e=new be(.5,.5,1,48),n=e.getAttribute("normal"),i=new Float32Array(n.count*3);for(let t=0;t<n.count;t++){let a=n.getY(t);(a>.5?V.front:a<-.5?V.back:V.walls).toArray(i,t*3)}return e.setAttribute("color",new re(i,3)),new S(e,s)}var nt=16.67;function Tt(s,{lit:e,outline:n},i,t){let{paths:a}=new ue().parse(`<svg xmlns="http://www.w3.org/2000/svg"><g transform="scale(1 -1)">${s.innerHTML}</g></svg>`),d={};for(let c of a){let{node:u,style:f}=c.userData,p=n.includes(u.id);if(!p&&!e.includes(u.id)||f.fill==="none")continue;let r=new Ae(ue.createShapes(c),{depth:nt,bevelEnabled:!1});r.center().scale(i,i,i),p&&tt(r),d[u.id]=new S(r,p?t:D(f.fill))}return d}export{We as a,Te as b,Ge as c,rt as d,Ie as e,zt as f,Lt as g,Ut as h,Bt as i,Ct as j,Dt as k,Pt as l,Ot as m,Wt as n,Tt as o};
