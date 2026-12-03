import {BackSide, Color, Mesh, Scene, ShaderMaterial, SphereGeometry, Vector3} from 'three';

/** Temporary authored atmosphere. Camera-relative and clock-driven, not an astronomical model. */
export class RegionalSky {
  readonly material=new ShaderMaterial({
    side:BackSide,depthWrite:false,depthTest:false,
    uniforms:{horizon:{value:new Color()},zenith:{value:new Color()},sunDirection:{value:new Vector3()},light:{value:1},hour:{value:12}},
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec3 direction; uniform vec3 horizon; uniform vec3 zenith; uniform vec3 sunDirection; uniform float light; uniform float hour;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){
        vec3 d=normalize(direction);float altitude=max(0.0,d.y);
        vec3 color=mix(horizon,zenith,pow(altitude,0.45));
        float sun=max(0.0,dot(d,sunDirection));float moon=max(0.0,dot(d,-sunDirection));
        color+=vec3(1.0,0.68,0.32)*pow(sun,24.0)*0.16*light;
        color=mix(color,vec3(1.0,0.87,0.57),smoothstep(0.99975,0.99986,sun)*smoothstep(-0.02,0.03,d.y));
        color=mix(color,vec3(0.69,0.79,0.94),smoothstep(0.99978,0.99988,moon)*(1.0-light)*smoothstep(0.0,0.05,d.y));
        // Restrained procedural cloud bands; clock controls their drift even while time is accelerated.
        vec2 p=d.xz/max(0.15,d.y)*2.5+vec2(hour*0.025,0.0);
        float cloud=noise(p)*0.65+noise(p*2.1)*0.25+noise(p*4.3)*0.1;
        float cover=smoothstep(0.61,0.78,cloud)*smoothstep(0.15,0.35,d.y)*0.2;
        color=mix(color,mix(horizon,vec3(0.92,0.94,0.96),light*0.7),cover);
        gl_FragColor=vec4(color,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  readonly mesh=new Mesh(new SphereGeometry(1000,32,16),this.material);
  private day=new Color(0x4e87b5);private night=new Color(0x081323);
  constructor(scene:Scene){this.mesh.renderOrder=-1000;this.mesh.frustumCulled=false;scene.add(this.mesh);}
  update(hour:number,position:Vector3,horizon:Color,light:number){
    this.mesh.position.copy(position);
    this.material.uniforms.horizon.value.copy(horizon);
    this.material.uniforms.zenith.value.copy(this.night).lerp(this.day,Math.min(1,light*1.6));
    this.material.uniforms.light.value=light;this.material.uniforms.hour.value=hour;
    const angle=(hour-6)*Math.PI/12;
    this.material.uniforms.sunDirection.value.set(Math.cos(angle),Math.sin(angle),.25).normalize();
  }
}
