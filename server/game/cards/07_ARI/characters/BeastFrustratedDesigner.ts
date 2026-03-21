import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'VE HAD IT! <EXERT>, 2 <INK_COST>, Banish 2 of your items — Deal 5 damage to chosen character.
export default class BeastFrustratedDesigner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '136_ARI',
            internalName: 'beast_frustrated designer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[I\'VE HAD IT!] <EXERT>, 2 <INK_COST>, Banish 2 of your items — Deal 5 damage to chosen character.',
            cannotTargetFirst: true,
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeat({ mode: TargetMode.Exactly, numCards: 2, zoneFilter: ZoneName.Item, controller: RelativePlayer.Self }, 'Choose 2 items to banish'),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 5 }),
            },
        });
    }
}
