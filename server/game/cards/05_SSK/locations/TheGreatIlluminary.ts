// rules_text: WARM WELCOME Characters with Support get +1 and +2 while here.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheGreatIlluminary extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '169_SSK',
            internalName: 'the great illuminary_radiant ballroom',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[WARM WELCOME] Characters with Support get +1 <LORE> and +2 <WILLPOWER> while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source) &&
                card.hasSomeKeyword(KeywordName.Support),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 2,
                lore: 1,
                moveCost: 0,
                singerValue: 0,
            })
        });
    }
}
