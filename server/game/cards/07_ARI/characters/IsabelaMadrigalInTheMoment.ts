import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, PlayType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M TIRED OF PERFECT Whenever one of your characters sings a song, this character can't be challenged until the start of your next turn.
// flavor_text: I just made something unexpected. Something sharp, something new.

export default class IsabelaMadrigalInTheMoment extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '25_ARI',
            internalName: 'isabela madrigal_in the moment',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I\'M TIRED OF PERFECT] Whenever one of your characters sings a song, this character can\'t be challenged until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.card.controller === context.source.controller &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether)
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.cardCannot({
                    cannot: AbilityRestriction.BeAttacked
                })
            }))
        });
    }
}
