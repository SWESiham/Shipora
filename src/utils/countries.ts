import wCountries from 'world-countries';
export interface CountryOption {
    name:string,
    code:string,
    dialCode:string;
}
export const COUNTRY_OPTIONS:CountryOption[] = wCountries.map((country)=>{
    const root = country.idd?.root || "";
    const suffix = country.idd?.suffixes?.[0] || '';
    const dialCode = country.idd?.suffixes?.length === 1 ? `${root}${suffix}` : root;
    return {
        name:country.name.common,
        code:country.cca2,
        dialCode,
    };
}).filter((c)=> c.dialCode !=='')
.sort((a,b)=>a.name.localeCompare(b.name));
