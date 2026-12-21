import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import * as T from 'three'

// A small orthographic depth kernel grounds the toys and brings out seams.
// Uses the existing render pass depth instead of re-drawing the diorama.
export function contacts() {
  const pass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, depthTex: { value: null }, viewHeight: { value: 16 } },
    vertexShader: `varying vec2 uv0;
    void main(){
      uv0=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `uniform sampler2D tDiffuse,depthTex;
    uniform float viewHeight;
    varying vec2 uv0;
    void main(){
      vec3 c=texture2D(tDiffuse, uv0).rgb;
      ivec2 res=textureSize(depthTex,0);
      float pixel=viewHeight/float(res.y);
      float z=134.9*texture2D(depthTex,uv0).r;
      vec3 normal=normalize(vec3(dFdx(z),dFdy(z),pixel));
      if(z<134.0){
        float t=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float ao=0.;
        vec2 direction=vec2(cos(t*6.283),sin(t*6.283));
        for(int i=0;i<16;i++){
          float r=(float(i)+t)/16.;
          vec2 offset=round(direction*(1.+r*r*.39/pixel));
          float s=texture2D(depthTex,uv0+offset/vec2(res)).r;
          vec3 d=vec3(offset*pixel,z-s*134.9);
          float l=length(d);
          ao+=max(0.,dot(d,normal)/max(l,.001)-.09)*(1.-smoothstep(.06,.77,l));
          direction=mat2(-.7374,.6755,-.6755,-.7374)*direction;
        }
        c*=max(.27,1.-ao*.129);
      }
      vec2 edge=uv0-.5;
      c*=1.038-dot(edge,edge)*.302;
      gl_FragColor=vec4(c,1.);
    }`,
  })
  return pass
}
export const makeDepth = () => new T.DepthTexture(1, 1, T.UnsignedIntType)
