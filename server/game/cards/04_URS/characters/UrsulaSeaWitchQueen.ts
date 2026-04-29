import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Ursula.) NOW I AM THE RULER! Whenever this character quests, exert chosen character. YOU'LL LISTEN TO ME! Other characters can't exert to sing songs.

export default class UrsulaSeaWitchQueen extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_URS',
            internalName: 'ursula_sea witch queen',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[NOW I AM THE RULER!] Whenever this character quests, exert chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({ target: context.target })),
            },
        });

        registrar.addConstantAbility({
            title: '[YOU\'LL LISTEN TO ME!] Other characters can\'t exert to sing songs.',
            matchTarget: (card, context) =>
                card.isCharacter() && card !== context.source,
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Sing }),
        });
    }
}
