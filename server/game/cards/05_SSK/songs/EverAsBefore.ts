// rules_text: Remove up to 2 damage from any number of chosen characters.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class EverAsBefore extends SongCard {
    protected override getImplementationId() {
        return {
            id: '162_SSK',
            internalName: 'ever as before',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Remove up to 2 damage from any number of chosen characters.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.isCharacter(),
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    canChooseNoTargets: true,
                    isRemoving: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0
                })
            }
        });
    }
}
