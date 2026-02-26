// rules_text: SAFE AND SOUND Characters get +3 <WILLPOWER> while here.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class RapunzelsTowerSecludedPrison extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '33_SSK',
            internalName: 'rapunzel\'s tower_secluded prison',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[SAFE AND SOUND] Characters get +3 <WILLPOWER> while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 3,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            })
        });
    }
}
