import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AMBUSH FROM THE DEEP When you play this character, deal 3 damage to chosen opposing damaged character.

export default class JetsamOpportunisticEel extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '77_WHI',
            internalName: 'jetsam_opportunistic eel',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[AMBUSH FROM THE DEEP] When you play this character, deal 3 damage to chosen opposing damaged character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 }),
            },
        });
    }
}
