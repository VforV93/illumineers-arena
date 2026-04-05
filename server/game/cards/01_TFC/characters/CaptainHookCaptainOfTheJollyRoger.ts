import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DOUBLE THE POWDER! When you play this character, you may return an action card named Fire the Cannons! from your discard to your hand.
export default class CaptainHookCaptainOfTheJollyRoger extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '173_TFC',
            internalName: 'captain hook_captain of the jolly roger',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DOUBLE THE POWDER!] When you play this character, you may return an action card named Fire the Cannons! from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Action,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.hasName('Fire the Cannons!'),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
