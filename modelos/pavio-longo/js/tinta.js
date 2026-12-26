// desenho da folha na placa de vídeo: gravura, aquarela, neblina e página virando
export const VERTICE = `#version 300 es
in vec2 a; out vec2 p; void main(){ p=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }`;

export const FRAGMENTO = `#version 300 es
precision highp float;
in vec2 p; out vec4 saida;
uniform sampler2D uA,uB,uRuido;
uniform vec2 uTela;              // tamanho em px de CSS
uniform float uPontos;            // largura em pontos de verdade
uniform float uHora,uVira,uRetrato;
uniform vec4 uEstA,uEstB;        // tinta, cor, mergulho, lado (-1 texto à esquerda, 1 à direita; em pé, onde o texto começa)
uniform vec4 uFotoA,uFotoB;      // foco x, foco y, proporção da foto, neblina
uniform vec2 uNivelA,uNivelB;    // claro e escuro da gravura

const vec3 TINTA=vec3(.114,.102,.2);

vec3 papel(vec2 q){
  vec2 a=q*vec2(uTela.x/uTela.y,1.);
  float f=textureLod(uRuido,a*.9,0.).r*.7+textureLod(uRuido,a*5.,0.).g*.3;
  vec3 c=mix(vec3(.832,.778,.664),vec3(.898,.852,.752),f);
  float fibra=textureLod(uRuido,a*vec2(2.,17.),0.).b;
  return c-smoothstep(.72,.9,fibra)*.022;
}

vec3 pagina(sampler2D foto,vec2 q,vec4 est,vec4 fo,vec2 nivel){
  vec3 base=papel(q);
  if(est.x<=.001) return base;
  float propor=uTela.x/uTela.y, dv=est.z, lado=est.w;
  float n1=textureLod(uRuido,q*vec2(propor,1.)*.8+lado*.13,0.).r;
  float n2=textureLod(uRuido,q*vec2(propor,1.)*3.1,0.).g;
  float ruga=(n1-.5)*.13+(n2-.5)*.05;

  // onde a foto mora na folha: ao lado do texto, ou em cima dele no celular
  float some=smoothstep(.75,1.,dv)*.16;
  float d=uRetrato>.5 ? (lado*(1.-dv)+dv+some)-q.y
                      : (lado<0.? q.x-(.425*(1.-dv)-some) : (1.-.425*(1.-dv)+some)-q.x)*propor;
  float beira=min(min(q.x,1.-q.x)*propor,uRetrato>.5? q.y-.055 : min(q.y-.06,1.-q.y))+dv*.4-.025;
  d=min(d,beira)+ruga;
  if(d<-.02) return base;
  float area=smoothstep(0.,.035,d);

  // câmera: a foto começa deslocada para o lado livre e volta ao centro quando a gente entra
  float meio=lado<0.? .7125 : .2875;
  float corre=lado<0.? clamp(meio-fo.x,0.,.24) : clamp(meio-fo.x,-.24,0.);
  vec2 desvio=(uRetrato>.5? vec2(0.,-.2) : vec2(corre,0.))*(1.-dv);
  vec2 cabe=propor>fo.z? vec2(1.,fo.z/propor) : vec2(propor/fo.z,1.);
  vec2 v=(q-.5-desvio);
  float r2=dot(v,v), aprox=(uRetrato>.5? mix(.72,1.3,dv) : 1.+.5*dv*dv)+.012*sin(uHora*.35);
  vec2 centro=.5+(1.-cabe)*(fo.xy-.5);
  vec2 u=centro+v*cabe;
  vec2 eixo=uRetrato>.5? mix(vec2(.5),fo.xy,dv) : fo.xy;
  u=eixo+(u-eixo)/aprox*(1.-dv*.16*r2);
  float lod=max(0.,log2(float(textureSize(foto,0).x)*cabe.x/(aprox*uPontos)));
  vec3 cor=textureLod(foto,u,lod).rgb;

  float luz=dot(textureLod(foto,u,lod+1.).rgb,vec3(.3,.59,.11));
  float tom=smoothstep(nivel.x,nivel.y,luz);
  vec2 centroFolha=vec2(.5)+desvio;
  float dist=length((q-centroFolha)*vec2(propor,1.));

  // traços de pena, mais grossos onde é escuro
  vec2 h=q*uTela;
  vec2 torto=(textureLod(uRuido,h/520.,0.).rg-.5)*26.;
  vec2 hh=h+torto;
  float passo=uRetrato>.5?4.6:5.2, aa=.22;
  float l1=abs(fract((hh.x*.42+hh.y*.91)/passo)-.5)*2.;
  float l2=abs(fract((hh.x*.88-hh.y*.47)/passo)-.5)*2.;
  float l3=abs(fract((hh.x*.05+hh.y)/(passo*.8))-.5)*2.;
  float g1=(1.-tom)*1.05-.08, g2=(1.-tom)*1.5-.75, g3=(1.-tom)*1.7-1.15;
  float traco=max(max(smoothstep(l1-aa,l1+aa,g1),smoothstep(l2-aa,l2+aa,g2)),smoothstep(l3-aa,l3+aa,g3));
  vec2 px=vec2(1.6)/uTela*cabe;
  float lx=dot(textureLod(foto,u+vec2(px.x,0.),lod).rgb-textureLod(foto,u-vec2(px.x,0.),lod).rgb,vec3(.33));
  float ly=dot(textureLod(foto,u+vec2(0.,px.y),lod).rgb-textureLod(foto,u-vec2(0.,px.y),lod).rgb,vec3(.33));
  float borda=smoothstep(.07,.24,length(vec2(lx,ly))/max(.35,nivel.y));
  traco=max(traco,borda*.85);
  float chega=smoothstep(0.,.16,est.x*1.75-dist*.85-n1*.5-.05*n2);
  vec3 grav=mix(base,TINTA+.05*n2,traco*chega*smoothstep(.0,.05,d)*.93);

  // aquarela
  float m=est.y*1.9-dist*.95-n1*.62-n2*.1;
  float mancha=smoothstep(0.,.05,m)*area;
  vec3 pinta=mix(cor*(.62+.5*base)+.045*base,cor,smoothstep(0.,.8,dv));
  // neblina que passa
  float t=uHora*.016;
  float neb=textureLod(uRuido,u*vec2(.75,.95)+vec2(t,t*.12),0.).r*.62+textureLod(uRuido,u*vec2(1.9,2.3)+vec2(t*1.9,-t*.3),0.).g*.38;
  neb=smoothstep(.4,.74,neb)*fo.w*smoothstep(.12,.55,u.y);
  pinta=mix(pinta,mix(vec3(.62,.66,.72),cor+.22,.5),neb*.8);
  // luz de vela tremendo onde a foto é quente
  float quente=clamp((cor.r-cor.b)*2.2,0.,1.);
  pinta*=1.+quente*(.09*sin(uHora*3.1)+.07*sin(uHora*4.7+1.)+.05);
  pinta=mix(pinta,TINTA,traco*(1.-smoothstep(.0,.55,dv))*.3);
  float aro=mancha*(1.-smoothstep(.0,.16,min(m,d*2.4)))*(1.-dv);
  pinta=mix(pinta,pinta*.55,aro);
  return mix(grav,pinta,mancha);
}

vec3 frente(vec2 q){ return pagina(uA,q,uEstA,uFotoA,uNivelA); }
bool dentro(vec2 q){ return q.x>=0.&&q.x<=1.&&q.y>=0.&&q.y<=1.; }

void main(){
  if(uVira<=.0005){ saida=vec4(frente(p),1.); return; }
  float A=uTela.x/uTela.y, raio=.11+.05*min(A,1.);
  vec2 dir=normalize(vec2(1.,.34)), P=p*vec2(A,1.);
  float s=dot(P,dir), fim=A*dir.x+dir.y, eixo=mix(fim+.02,-raio-.03,uVira), x=s-eixo;
  #define FONTE(k) ((P+dir*(k))/vec2(A,1.))
  float PI=3.14159265;
  if(x>raio){
    float so=exp(-(x-raio)*9.)*.5*smoothstep(0.,.08,uVira);
    saida=vec4(pagina(uB,p,uEstB,uFotoB,uNivelB)*(1.-so),1.); return;
  }
  // verso da folha, por cima
  float arco=x>0.? (PI-asin(clamp(x/raio,0.,1.)))*raio : PI*raio-x;
  vec2 q=FONTE(arco-x);
  vec2 margem=min(q,1.-q)*uTela;
  float corte=clamp(min(margem.x,margem.y)+.5,0.,1.);
  vec3 verso=vec3(0.);
  if(corte>0.){
    float c=x>0.? sqrt(1.-x*x/raio/raio) : 1.;
    vec3 v=papel(vec2(1.-q.x,q.y));
    float fantasma=textureLod(uRuido,q*vec2(A,1.)*.8,0.).r;
    v=mix(v,v*vec3(.86,.83,.82),smoothstep(.35,.7,fantasma)*.5);
    verso=v*(.55+.5*c-.1*exp(-abs(x)*9.));
    if(corte>=1.){ saida=vec4(verso,1.); return; }
  }
  if(x>0.){
    float a1=asin(clamp(x/raio,0.,1.))*raio;
    q=FONTE(a1-x);
    if(dentro(q)){ saida=vec4(mix(frente(q)*(1.-.45*x/raio),verso,corte),1.); return; }
    saida=vec4(pagina(uB,p,uEstB,uFotoB,uNivelB)*.55*(1.-corte)+verso*corte,1.); return;
  }
  // sombra do verso sobre a folha que ainda está no lugar
  vec2 perto=(q-clamp(q,0.,1.))*vec2(A,1.);
  float so=exp(-length(perto)*16.)*.42;
  saida=vec4(mix(frente(p)*(1.-so),verso,corte),1.);
}`;
