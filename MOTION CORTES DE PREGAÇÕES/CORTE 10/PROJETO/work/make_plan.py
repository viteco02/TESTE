import json
d=json.load(open('cut_words.json')); W=d['words']; D=d['dur']; S=d['segs']
def at(word, after=0.0):
    for w in W:
        if w['t']>=after and w['w'].strip('.,?!:“”').lower()==word.lower(): return w['t']
    raise Exception(word)
jes=at('Jesus'); 
plan={'dur':D,'title':3.4,'outro':7.933,'segs':S,'words':W,'jesus':jes,'hookDim':True,
 'keys':['jesus','cristo','cordeiro','estrela','leão','principal','medo','redenção','cabeça','resgatou'],
 'under':['guerra','crise','revelação','personagem','sempre','perto'],
 'struck':[{'t':at('guerra')-0.15,'t1':S[0][1],'word':'GUERRA','y':520},{'t':at('crise')-0.15,'t1':S[1][1],'word':'CRISE','y':520}],
 'boxes':[{'t0':S[3][0]+0.25,'t1':S[4][1]-0.05,'ref':'APOCALIPSE 1:1','text':'“Revelação de Jesus Cristo, que Deus Lhe deu para mostrar aos Seus servos as coisas que em breve devem acontecer.”'},
          {'t0':at('Quando')-0.3,'t1':S[23][1]-0.05,'ref':'LUCAS 21:28','text':'“Ora, ao começarem estas coisas a suceder, exultai e erguei a vossa cabeça; porque a vossa redenção se aproxima.”'}],
 'cards':[{'t':S[7][0],'n':'4','lbl':'NO APOCALIPSE','word':'os nomes de Jesus'}],
 'list':{'t0':S[10][0],'t1':S[18][1]+0.1,'title':'JESUS NO APOCALIPSE','items':[
    {'t':at('Cordeiro'),'text':'o Cordeiro','ref':'APOCALIPSE 5'},
    {'t':at('Rei'),'text':'Rei dos reis','ref':'APOCALIPSE 19'},
    {'t':at('Estrela'),'text':'a Estrela da manhã','ref':'APOCALIPSE 22'},
    {'t':at('Leão'),'text':'o Leão de Judá','ref':'APOCALIPSE 5:5'}]},
 'big':[{'t0':at('medo')-0.1,'t1':S[21][1]+0.05,'text':'medo?','y':430,'size':300,'serif':True},
        {'t0':at('principal')-0.2,'t1':S[19][1],'text':'PROTAGONISTA','y':520,'size':150}],
 'flashes':[jes-0.03, S[7][0], at('Cordeiro')-0.02],
}
shots=[]; zs=[1.0,1.06,1.16,1.04,1.12,1.0,1.1]
for i,(a,b) in enumerate(S): shots.append({'t':a,'z':zs[i%len(zs)]})
for t in (at('Jesus')-0.2, at('principal')-0.25, at('medo')-0.2, at('levantai')-0.25, at('redenção')-0.25): shots.append({'t':t,'z':1.24})
shots.sort(key=lambda s:s['t']); plan['shots']=shots
F=json.load(open('face.json')); plan['face']={'t':[r[0] for r in F],'x':[r[1] for r in F],'y':[r[2] for r in F]}
json.dump(plan,open('../proj/src/plan.json','w'),ensure_ascii=False); print('dur',D,'total',D+3.4+7.933)
