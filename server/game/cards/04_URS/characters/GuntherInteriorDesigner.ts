import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: SAD-EYED PUPPY When this character is challenged and banished, each opponent chooses one of their characters and returns that card to their hand.
// flavor_text: I hate to cover this trap door. It really pulls the room together!

export default class GuntherInteriorDesigner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_URS',
            internalName: 'gunther_interior designer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SAD-EYED PUPPY] When this character is challenged and banished, each opponent chooses one of their characters and returns that card to their hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                choosingPlayer: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            }),
        });
    }
}
