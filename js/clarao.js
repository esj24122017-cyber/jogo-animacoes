// cor do mapa (o tiro não ilumina o cenário)
import {materialColor,uniform,float,vec3,vec4,dFdx,dFdy,luminance,saturation} from 'three/tsl';
export const ultra=uniform(0);
// Ultra: relevo tirado da própria textura e cor um pouco mais viva, por cima da luz já calculada
const tom=luminance(materialColor.rgb),relevo=dFdx(tom).add(dFdy(tom)).mul(-2).clamp(-.22,.22);
const base=saturation(materialColor.rgb.mul(relevo.mul(ultra).add(1)),ultra.mul(.18).add(1));
export const corComClarao=vec4(base.mul(2.1).mul(vec3(ultra.mul(.12).add(1),ultra.mul(.04).add(1),float(1).sub(ultra.mul(.06)))),materialColor.a);
