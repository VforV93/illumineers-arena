import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) THE GOSPEL TRUTH Whenever you play a song, you may return chosen character with 2 or less to their player's hand.

export default class TheMusesProclaimersOfHeroes extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_URS',
            internalName: 'the muses_proclaimers of heroes',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THE GOSPEL TRUTH] Whenever you play a song, you may return chosen character with 2 or less <STRENGTH> to their player\'s hand.',
            optional: true,
            when: {
                [EventName.OnCardPlayed]: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong()
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
