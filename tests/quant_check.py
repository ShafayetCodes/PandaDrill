"""Independent answer checks for the 20 Quant lessons. Run with Python 3.10+ and Node."""
from pathlib import Path
import json
from math import comb, factorial, sqrt, lcm, pi, prod
from fractions import Fraction
from statistics import pstdev
from itertools import product, combinations
import subprocess

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
source=(assets/'content.js').read_text()
js=source+"""
const qs=lessons.filter(l=>l.topic===1).flatMap(l=>l.list.map(i=>bank[i]));
console.log(JSON.stringify(qs.map(q=>q.compare?'ABCD'[q.index]:q.opts?q.opts.slice(0,q.n).join('|'):q.answer)));
"""
keys=json.loads(subprocess.run(['node'],input=js,text=True,check=True,capture_output=True).stdout)
def join(xs):
    return '|'.join(str(x).replace('-','−') for x in xs)
def relation(pairs):
    rel={'A' if a>b else 'B' if a<b else 'C' for a,b in pairs}
    return rel.pop() if len(rel)==1 else 'D'
def factors(k):
    return sum(k%d==0 for d in range(1,k+1))
def solve(test):
    roots=[x for x in range(-100,101) if test(x)]
    assert len(roots)==1
    return roots[0]
def integer(x):
    assert abs(x-round(x))<1e-8
    return round(x)

sets=[[1,1,9,9],[3,3,7,7],[4,5,5,6],[5,5,5,5],[2,4,6,8]]
data={'East':(60,90),'North':(80,60),'West':(40,50)}
dice=[a+b for a,b in product(range(1,7),repeat=2)]
a,b=3,6
expected=[
next(x for x in [12,16,27,35,49] if factors(x)==3),lcm(12,18),relation([(x*x%4,1) for x in range(-51,52,2)]),join(x for x in [6,8,14,16,21,24] if 84%x==0),3**27%10,
64*3//8,36*5//2,relation([(7/12,5/9)]),str((1-Fraction(1,3))*(1-Fraction(3,4))),solve(lambda b:b>0 and 8*b+15*b==92*12),
integer(100*1.2*.8),integer(72/.75),'C',solve(lambda n:12*5==40+n),str(integer((1.5*.9-1)*100))+'%',
integer(1/(1/6+1/3)),str(integer(2/(1/60+1/40)))+' km/h',relation([(8*6*2/12,7)]),(150+450)//30,str(20//(4+6)*4)+' km',
solve(lambda x:3*(2*x-5)==4*x+9),next(i+j for i,j in product(range(12),repeat=2) if 2*i+j==11 and i-j==1),relation([(2/3,2/3)]),solve(lambda n:7*n+4*(30-n)==156),solve(lambda k:all(k*x+6==3*(x+2) for x in [0,1])),
join(x for x in range(6) if 5-2*x<1),relation([(x*x,4) for x in [-2.5,-1,0,1]]),sum(abs(2*x-1)<=7 for x in range(-10,11)),'x² > y²|1/x > 1/y|xy > 0',relation([((x-2)/(x+2),1) for x in range(3,10)]),
solve(lambda x:2**x*4**3==512),relation([(abs(x),x) for x in [-1,1]]),str(integer((sqrt(72)+sqrt(8))/sqrt(2)))+'√2',integer((1/3)**-3+2**0),'3|−3',
join(x for x in range(-8,9) if x*x-7*x+10==0),11**2-2*24,relation([(x*x-6*x+10,0) for x in range(-10,11)]),integer(2*sqrt(16)),min(2*x*x+8*x+11 for x in range(-10,11)),
4*180//9,join(x for x in [5,6,10,12,13,14] if 4+x>9 and x<9+4),relation([(5+12+sqrt(25+144),30)]),27*25//9,360//(180-150),
str(integer(2*sqrt(36)))+'π',integer(sqrt(16*4)),relation([(pi*9*4,5**3)]),2**2,integer(sqrt(4**2+3**2+12**2)),
join([(-7-5)//6]),11-3*2,relation([(2**2+(-3)**2,(-2)**2+3**2)]),8*2-10,'y = 3x/2 + 1',
(3*2+1)**2-2,7+24*4,sum(3*2**i for i in range(6)),relation([(1/(1+a*a),1/(1+b*b)) for a in range(2,8) for b in range(1,a)]),join(x for x in range(-10,11) if abs(x-2)==5),
14*6-12*5,'Standard deviation',relation([(9,(28+x)/5) for x in range(12,30)]),(20*70+30*85)//50,', '.join(map(str,max(sets,key=pstdev))),
sum(y for x,y in data.values()),max(data,key=lambda k:data[k][1]/data[k][0]),round(80*100/180),relation([(sum(data['North']),sum(data['East']))]),join(k for k,v in data.items() if sum(v)>120),
str(Fraction(comb(4,2),comb(10,2))),1-.5**3,relation([(dice.count(7),dice.count(8))]),round(1-.6*.5,2),30+28+10-50,
factorial(5)//4,comb(8,3),sum(len(set(str(n)))==4 for n in range(1000,10000)),relation([(6*5,comb(6,3))]),2*factorial(4),
factors(360),(2*3**2+1)%7,len(str(factorial(100)))-len(str(factorial(100)).rstrip('0')),relation([(6*90,540)]),join(n for n in [5,8,9,12,16,24] if all((p*p-1)%n==0 for p in [5,7,11,13,17,19])),
5**3-3*5,relation([(a*(1-b),b*(1-a)) for a,b in [(.1,.3),(.7,.9)]]),join(x for x in [-5,-3,0,2,4] if (x-1)*(x+4)/(x-3)<0),integer(min(x+16/x for x in range(1,17))),join(x for x in [-2,-1,0,3,4] if abs(x-3)+abs(x+1)==4),
relation([((x+y)**2,4*x*y) for x,y in combinations(range(1,9),2)]),relation([(x*(20-x),100) for x in range(1,20)]),relation([(len(range(3,6*n+1,3)),len(range(2,4*n+1,2))) for n in range(1,10)]),relation([(0,.25)]),relation([((i+1)**2,i*(i+2)) for i in range(1,10)]),
solve(lambda x:30*(40-x)==21*40),str(Fraction(sum((a+b)%2==0 for a,b in combinations(range(1,11),2)),45)),next(x for x in range(1,500) if factors(x)==12),'25π − '+str(10**2//2),integer(8/(1/12+1/20))
]
assert len(expected)==len(keys)==100
for idx,(actual,reference) in enumerate(zip(keys,expected)):
    assert str(actual)==str(reference),(idx+1,actual,reference)
print('100 Quant keys matched the separate reference checks.')

# Separate keys for all mock paths, including both second-section variants.
mock_code = source + (assets/'mock-data.js').read_text() + """
console.log(JSON.stringify(mockForms.map(f=>f.q.map(a=>a.map(i=>{
 const q=bank[i];
 return q.compare?'ABCD'[q.index]:q.opts?q.opts.slice(0,q.n).join('|'):q.answer;
})))));
"""
mock_keys=json.loads(subprocess.run(['node'],input=mock_code,text=True,check=True,capture_output=True).stdout)
ref = [
 [
  ['C','D','A','B',str(int(54/(.9*.8)+.001)),(19+2*3)/5,str(Fraction(comb(3,2),comb(8,2))),join(x for x in [5,15,4,18,20] if 4<x<18),'East',(240-200)/2,str(pow(2,17,7)),9*2/3],
  ['A','B','D','2',3*(3*(3*2-1)-1)-1,'−3/2',str((12*68+8*83)//20),.09*30/(.12-.09),str(6*5)],
  ['B',15*8/2,str(75//3*8),'6|8',4*9-23,'1/2'],
  ['D',9*12/(9+12+15),str(90//(30//30+60//60)),'−4|5/2',10*5-1-2-8-9,str(Fraction(3,comb(5,2)))]
 ],
 [
  ['C','A','B','A',str(comb(9,2)),2*(2*2**2-3)**2-3,'24','48|72',120/200*100,str(Fraction(50,250)),1/(1/8+1/12),'9'],
  ['C','D','B',next(x for x in range(9,64,9) if x%7==1),'25%','−4|−1|1',sqrt(8**2+6**2),'Decreases by 1',str(Fraction(4*2,comb(6,2)))],
  ['C',40*3/8,str((28//4)**2),'6','3/4',21-3],
  ['D',20/(2/3)**2,'18π − 36',str(4**3-3*4),str(Fraction(comb(4,2)*5,comb(9,3))),(140-8*11+6)/2]
 ]
]
assert [[len(a) for a in f] for f in mock_keys] == [[12,9,6,6]]*2
for fi,form in enumerate(ref):
    for si,section in enumerate(form):
        for i,expected in enumerate(section):
            actual=mock_keys[fi][si][i]
            match=actual==expected if isinstance(expected,str) else abs(actual-expected)<1e-9
            assert match,(fi,si,i,actual,expected)
print('66 mock Quant keys matched the separate reference checks.')
