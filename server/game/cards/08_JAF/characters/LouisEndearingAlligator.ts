import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LouisEndearingAlligator extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '95_JAF',
            internalName: 'louis_endearing alligator'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[SENSITIVE SOUL]', text: 'This character enters play exerted.' });
        registrar.addWhenPlayedAbility({
            title: '[FRIENDLIER THAN HE LOOKS] When you play this character, chosen opposing character gains Reckless during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen opposing character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (event, context) => {
                            return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                    })
                }))
            }
        });
    }
}
