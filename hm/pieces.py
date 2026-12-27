import sys;sys.path.insert(0,'.');from gear import *
# list separate pieces of each outfit
for fem,L in((0,['male_casualsuit01','male_casualsuit03','male_casualsuit05','male_casualsuit04','male_casualsuit06','male_elegantsuit01','male_worksuit01','toigo_male_double-breasted_suit','toigo_suit_with_dinner_jacket','toigo_suit_with_jacket_and_bowtie']),(1,['female_casualsuit01','female_casualsuit02','female_elegantsuit01','female_sportsuit01','toigo_female_double-breasted_suit','toigo_female_suit'])):
    B=Body(fem)
    for i in L:
        c=item('outfits',i);p=pack(c['file'].split('/')[1][:-5]);W=pweights(p);V=B.w(fit(p,B.v0),W);r=comps(p['F'],len(V));o=[]
        for q in np.unique(r):
            vs=np.unique([x for f,rr in zip(p['F'],r) if rr==q for x in f]);P=V[vs];o.append((len(vs),'z%.1f-%.1f'%(P[:,2].min(),P[:,2].max()),'y%.1f..%.1f'%(P[:,1].min(),P[:,1].max()),'x%.1f..%.1f'%(P[:,0].min(),P[:,0].max())))
        print(i,*sorted(o,reverse=True)[:12],len(o))
