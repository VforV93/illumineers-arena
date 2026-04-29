import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PlayType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Pegasus.) Evasive (Only characters with Evasive can challenge this character.) HOP ON! When you play this character, if you used Shift to play him, your characters gain Evasive until the start of your next turn.

export default class PegasusCloudRacer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '83_URS',
            internalName: 'pegasus_cloud racer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HOP ON!] When you play this character, if you used Shift to play him, your characters gain Evasive until the start of your next turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card === context.source &&
                    event.playType === PlayType.PlayFromHandShift,
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.getPlayCharacters(),
                targetPlayer: context.player,
                effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
            })),
        });
    }
}
